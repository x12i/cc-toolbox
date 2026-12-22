'use strict';

const fs = require('fs');
const { detectPlatform } = require('./detect');
const { psQuote } = require('./quote');
const { runPowershell } = require('./utils');

const SSH_RULE = 'OpenSSH-Server-In-TCP';
const DEV_RULE = 'Remote-Dev-Ports';
const WINDOWS_SSHD = 'C:\\ProgramData\\ssh\\sshd_config';
const UBUNTU_SSHD = '/etc/ssh/sshd_config';

function asList(value) {
  if (value == null || value === '') return [];
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  return String(value).split(',').map((item) => item.trim()).filter(Boolean);
}

function isAny(values) {
  const list = asList(values);
  return list.length === 0 || list.every((item) => /^any$/i.test(item));
}

function uniqueAddresses(values) {
  return [...new Set(asList(values).filter((item) => item && !/^any$/i.test(item)))];
}

function parseSshdConfig(text) {
  const result = {
    listenAddresses: [],
    matchLocalAddresses: [],
    passwordAuthentication: null,
    matchPasswordAuthentication: null,
    pubkeyAuthentication: null,
    matchPubkeyAuthentication: null
  };
  if (!text) return result;

  let inMatch = false;
  let matchApplies = false;
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const match = line.match(/^Match\s+(.*)$/i);
    if (match) {
      inMatch = true;
      const local = match[1].match(/LocalAddress\s+([^\s]+)/i);
      matchApplies = !!local;
      if (local) {
        for (const address of local[1].split(',')) {
          const trimmed = address.trim();
          if (trimmed && !result.matchLocalAddresses.includes(trimmed)) {
            result.matchLocalAddresses.push(trimmed);
          }
        }
      }
      continue;
    }
    const listen = line.match(/^ListenAddress\s+(\S+)/i);
    if (listen && !inMatch) {
      result.listenAddresses.push(listen[1]);
      continue;
    }
    const password = line.match(/^PasswordAuthentication\s+(\S+)/i);
    if (password) {
      if (inMatch && matchApplies) result.matchPasswordAuthentication = password[1].toLowerCase();
      else if (!inMatch) result.passwordAuthentication = password[1].toLowerCase();
      continue;
    }
    const pubkey = line.match(/^PubkeyAuthentication\s+(\S+)/i);
    if (pubkey) {
      if (inMatch && matchApplies) result.matchPubkeyAuthentication = pubkey[1].toLowerCase();
      else if (!inMatch) result.pubkeyAuthentication = pubkey[1].toLowerCase();
    }
  }
  return result;
}

function passwordAuthOff(sshd) {
  if (!sshd) return false;
  if (sshd.matchLocalAddresses.length) {
    const value = sshd.matchPasswordAuthentication || sshd.passwordAuthentication || 'yes';
    return value === 'no';
  }
  return (sshd.passwordAuthentication || 'yes') === 'no';
}

function acceptedSshAddresses({ firewall, sshd }) {
  const match = uniqueAddresses(sshd && sshd.matchLocalAddresses);
  if (match.length) return match;
  const listen = uniqueAddresses(sshd && sshd.listenAddresses);
  if (listen.length) return listen;
  const local = uniqueAddresses(firewall && firewall.localAddress);
  if (local.length) return local;
  return [];
}

function inspectWindowsFirewallRule(name) {
  const cmd = [
    `$rule = Get-NetFirewallRule -Name ${psQuote(name)} -ErrorAction SilentlyContinue`,
    'if (-not $rule) { @{ exists = $false } | ConvertTo-Json -Compress; exit 0 }',
    '$addr = $rule | Get-NetFirewallAddressFilter',
    '$iface = $rule | Get-NetFirewallInterfaceFilter',
    '$port = $rule | Get-NetFirewallPortFilter',
    '@{',
    '  exists = $true',
    "  enabled = [bool]($rule.Enabled -eq 'True' -or $rule.Enabled -eq $true -or $rule.Enabled -eq 1)",
    '  interfaceAlias = @($iface.InterfaceAlias)',
    '  localAddress = @($addr.LocalAddress)',
    '  remoteAddress = @($addr.RemoteAddress)',
    '  localPort = @($port.LocalPort)',
    '} | ConvertTo-Json -Compress'
  ].join('\n');
  const res = runPowershell(cmd, { silent: true });
  if (!res.ok || !res.stdout) {
    return { exists: false, enabled: false, interfaceAlias: [], localAddress: [], remoteAddress: [], localPort: [] };
  }
  try {
    const parsed = JSON.parse(res.stdout.trim().split(/\r?\n/).pop().replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false'));
    return {
      exists: !!parsed.exists,
      enabled: !!parsed.enabled,
      interfaceAlias: asList(parsed.interfaceAlias),
      localAddress: asList(parsed.localAddress),
      remoteAddress: asList(parsed.remoteAddress),
      localPort: asList(parsed.localPort)
    };
  } catch (err) {
    return { exists: false, enabled: false, interfaceAlias: [], localAddress: [], remoteAddress: [], localPort: [] };
  }
}

function readSshdConfig(platform = detectPlatform()) {
  const filePath = platform === 'windows' ? WINDOWS_SSHD : UBUNTU_SSHD;
  try {
    return { ...parseSshdConfig(fs.readFileSync(filePath, 'utf8')), readable: true };
  } catch (err) {
    return { ...parseSshdConfig(''), readable: false };
  }
}

function inspectSshScope(platform = detectPlatform()) {
  const sshd = readSshdConfig(platform);
  if (platform !== 'windows') {
    return {
      platform,
      sshd,
      firewall: null,
      devFirewall: null,
      acceptedAddresses: acceptedSshAddresses({ firewall: null, sshd }),
      passwordAuthOff: passwordAuthOff(sshd)
    };
  }
  const firewall = inspectWindowsFirewallRule(SSH_RULE);
  const devFirewall = inspectWindowsFirewallRule(DEV_RULE);
  return {
    platform,
    sshd,
    firewall,
    devFirewall,
    acceptedAddresses: acceptedSshAddresses({ firewall, sshd }),
    passwordAuthOff: passwordAuthOff(sshd)
  };
}

function formatScope(rule) {
  if (!rule || !rule.exists) return 'missing';
  const iface = isAny(rule.interfaceAlias) ? 'Any' : asList(rule.interfaceAlias).join(',');
  const local = isAny(rule.localAddress) ? 'Any' : asList(rule.localAddress).join(',');
  const remote = isAny(rule.remoteAddress) ? 'Any' : asList(rule.remoteAddress).join(',');
  return `interface ${iface}; local ${local}; remote ${remote}`;
}

function sshRuleIsAny(rule) {
  if (!rule || !rule.exists) return false;
  return isAny(rule.interfaceAlias) || isAny(rule.localAddress) || isAny(rule.remoteAddress);
}

function evaluateSshScope(scope, { allowAnySsh = false } = {}) {
  const failures = [];
  const reports = [];
  if (scope.platform === 'windows') {
    const rule = scope.firewall;
    if (!rule || !rule.exists || !rule.enabled) {
      failures.push('SSH firewall rule is missing or disabled');
    } else {
      reports.push(`SSH allow scope: ${formatScope(rule)}`);
      if (sshRuleIsAny(rule) && !allowAnySsh) {
        failures.push('SSH firewall rule is open to Any');
      }
    }
    if (scope.devFirewall && scope.devFirewall.exists) {
      reports.push(`Dev ports allow scope: ${formatScope(scope.devFirewall)}`);
    }
  }
  if (scope.sshd && (scope.sshd.matchLocalAddresses.length || scope.sshd.listenAddresses.length || scope.platform === 'windows')) {
    reports.push(`SSH listener addresses: ${scope.acceptedAddresses.join(', ') || 'default'}`);
  }
  if (scope.sshd && scope.sshd.readable === false) {
    reports.push('Password authentication: unknown');
    failures.push('Could not read sshd configuration to confirm password authentication is off');
  } else {
    reports.push(`Password authentication: ${scope.passwordAuthOff ? 'off' : 'on'}`);
    if (!scope.passwordAuthOff) {
      failures.push('Password authentication is on for the HostPair SSH listener');
    }
  }
  if (scope.platform === 'windows' && scope.firewall && scope.firewall.exists && !isAny(scope.firewall.localAddress)) {
    const firewallLocal = uniqueAddresses(scope.firewall.localAddress);
    const accepted = scope.acceptedAddresses;
    if (accepted.length && firewallLocal.length && !accepted.some((address) => firewallLocal.includes(address))) {
      failures.push('SSH firewall local address does not match the SSH listener');
    }
  }
  return { ok: failures.length === 0, failures, reports };
}

function remoteAddressArg(addresses) {
  const list = asList(addresses);
  if (!list.length) return null;
  return list.map((item) => psQuote(item)).join(',');
}

function sshFirewallInstallCommand(ctx = {}) {
  const allowAny = !!ctx.allowAnySsh;
  const iface = ctx.sshInterface ? String(ctx.sshInterface).trim() : '';
  const local = ctx.sshLocalAddress ? String(ctx.sshLocalAddress).trim() : '';
  const remote = asList(ctx.sshRemoteAddresses || ctx.sshRemoteAddress);
  return [
    `$existing = Get-NetFirewallRule -Name '${SSH_RULE}' -ErrorAction SilentlyContinue`,
    'if ($existing) {',
    `  Enable-NetFirewallRule -Name '${SSH_RULE}'`,
    "  Write-Host 'Kept existing SSH firewall rule and its current scope'",
    '  exit 0',
    '}',
    allowAny
      ? `New-NetFirewallRule -Name '${SSH_RULE}' -DisplayName 'OpenSSH SSH Server (sshd)' -Enabled True -Direction Inbound -Protocol TCP -Action Allow -LocalPort 22 | Out-Null`
      : (iface && local && remote.length
        ? `New-NetFirewallRule -Name '${SSH_RULE}' -DisplayName 'OpenSSH SSH Server (sshd)' -Enabled True -Direction Inbound -Protocol TCP -Action Allow -LocalPort 22 -InterfaceAlias ${psQuote(iface)} -LocalAddress ${psQuote(local)} -RemoteAddress ${remoteAddressArg(remote)} | Out-Null`
        : "Write-Host 'SSH firewall rule is missing. Pass --ssh-interface, --ssh-local-address, and --ssh-remote-address, or pass --allow-any-ssh.'; exit 1")
  ].join('\n');
}

function devPortsInstallCommand(ctx = {}) {
  const allowAny = !!ctx.allowAnyDevPorts;
  const iface = ctx.sshInterface ? String(ctx.sshInterface).trim() : '';
  const local = ctx.sshLocalAddress ? String(ctx.sshLocalAddress).trim() : '';
  const remote = asList(ctx.sshRemoteAddresses || ctx.sshRemoteAddress);
  return [
    `$existing = Get-NetFirewallRule -Name '${DEV_RULE}' -ErrorAction SilentlyContinue`,
    'if ($existing) {',
    "  Write-Host 'Kept existing remote development firewall rule'",
    '  exit 0',
    '}',
    allowAny
      ? `New-NetFirewallRule -Name '${DEV_RULE}' -DisplayName 'Remote Development (3000-3999)' -Enabled True -Direction Inbound -Protocol TCP -Action Allow -LocalPort 3000-3999 | Out-Null`
      : (iface && local && remote.length
        ? `New-NetFirewallRule -Name '${DEV_RULE}' -DisplayName 'Remote Development (3000-3999)' -Enabled True -Direction Inbound -Protocol TCP -Action Allow -LocalPort 3000-3999 -InterfaceAlias ${psQuote(iface)} -LocalAddress ${psQuote(local)} -RemoteAddress ${remoteAddressArg(remote)} | Out-Null`
        : "Write-Host 'Remote development ports were not opened. Pass --ssh-interface, --ssh-local-address, and --ssh-remote-address to scope them, or pass --allow-any-dev-ports.'; exit 0")
  ].join('\n');
}

module.exports = {
  SSH_RULE,
  DEV_RULE,
  parseSshdConfig,
  passwordAuthOff,
  acceptedSshAddresses,
  inspectSshScope,
  inspectWindowsFirewallRule,
  formatScope,
  sshRuleIsAny,
  evaluateSshScope,
  sshFirewallInstallCommand,
  devPortsInstallCommand,
  isAny,
  asList
};
