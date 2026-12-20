'use strict';

const { heading, success, fail, warn, dim, runFor } = require('./utils');
const { getLocalIp } = require('./detect');
const { getAgent, isCodingAgent } = require('./agents');
const { quoteFor } = require('./quote');
const { CLI_NAME } = require('./brand');

function agentCheck(platform, agentId) {
  if (!isCodingAgent(agentId)) return null;
  const agent = getAgent(agentId);
  if (!agent) return null;
  if (platform === 'windows') {
    return {
      name: `${agent.label} installed`,
      cmd: [
        `if (Get-Command ${agent.command} -ErrorAction SilentlyContinue) { ${agent.command} --version }`,
        `elseif (Test-Path "$env:APPDATA\\npm\\${agent.command}.cmd") { & "$env:APPDATA\\npm\\${agent.command}.cmd" --version }`,
        ...(agent.windowsBinFallbacks || []).map((fallback) => `elseif (Test-Path "${fallback}") { & "${fallback}" --version }`),
        'else { exit 1 }'
      ].join(' '),
      platform: 'windows',
      role: 'host'
    };
  }
  return {
    name: `${agent.label} installed`,
    cmd: `${agent.command} --version || (test -f "$HOME/.npm-global/bin/${agent.command}" && "$HOME/.npm-global/bin/${agent.command}" --version) || (test -f "/usr/local/bin/${agent.command}" && "/usr/local/bin/${agent.command}" --version) || (test -f "$HOME/.local/bin/${agent.command}" && "$HOME/.local/bin/${agent.command}" --version)`,
    platform: 'ubuntu',
    role: 'host'
  };
}

function projectsCheck(platform, projectsDir) {
  if (!projectsDir) return null;
  const quoted = quoteFor(platform, projectsDir);
  if (platform === 'windows') {
    return {
      name: 'Projects directory exists',
      cmd: `if (Test-Path ${quoted}) { exit 0 } else { exit 1 }`,
      platform: 'windows',
      role: 'host'
    };
  }
  return {
    name: 'Projects directory exists',
    cmd: `test -d ${quoted}`,
    platform: 'ubuntu',
    role: 'host'
  };
}

const BASE_CHECKS = [
  {
    name: 'SSH service active',
    cmd: 'systemctl is-active --quiet ssh || systemctl is-active --quiet sshd || (command -v service >/dev/null && service ssh status >/dev/null 2>&1)',
    platform: 'ubuntu',
    role: 'host'
  },
  {
    name: 'SSH client available',
    cmd: 'command -v ssh',
    platform: 'ubuntu',
    role: 'client'
  },
  {
    name: 'Node.js installed',
    cmd: 'node --version',
    platform: 'ubuntu',
    role: 'host'
  },
  {
    name: 'npm installed',
    cmd: 'npm --version',
    platform: 'ubuntu',
    role: 'host'
  },
  {
    name: 'Git installed',
    cmd: 'git --version',
    platform: 'ubuntu',
    role: 'host'
  },
  {
    name: 'Cursor installed',
    cmd: 'command -v cursor || test -x /snap/bin/cursor || test -d /opt/Cursor || test -f /usr/bin/cursor',
    platform: 'ubuntu',
    role: 'any'
  },
  {
    name: 'SSH client available',
    cmd: 'command -v ssh',
    platform: 'mac',
    role: 'client'
  },
  {
    name: 'Cursor installed',
    cmd: 'command -v cursor || test -d "/Applications/Cursor.app"',
    platform: 'mac',
    role: 'client'
  },
  {
    name: 'SSH service running',
    cmd: "if ((Get-Service -Name sshd -ErrorAction SilentlyContinue).Status -eq 'Running') { exit 0 } else { exit 1 }",
    platform: 'windows',
    role: 'host'
  },
  {
    name: 'SSH firewall rule enabled',
    cmd: "$r = Get-NetFirewallRule -Name 'OpenSSH-Server-In-TCP' -ErrorAction SilentlyContinue | Where-Object { $_.Enabled -eq 'True' -or $_.Enabled -eq $true -or $_.Enabled -eq 1 }; if ($r) { exit 0 } else { exit 1 }",
    platform: 'windows',
    role: 'host'
  },
  {
    name: 'Node.js installed',
    cmd: 'if (Get-Command node -ErrorAction SilentlyContinue) { node --version } else { exit 1 }',
    platform: 'windows',
    role: 'host'
  },
  {
    name: 'npm installed',
    cmd: 'if (Get-Command npm -ErrorAction SilentlyContinue) { npm --version } else { exit 1 }',
    platform: 'windows',
    role: 'host'
  },
  {
    name: 'Git installed',
    cmd: 'if (Get-Command git -ErrorAction SilentlyContinue) { git --version } else { exit 1 }',
    platform: 'windows',
    role: 'host'
  },
  {
    name: 'Cursor installed',
    cmd: 'if (Get-Command cursor -ErrorAction SilentlyContinue) { cursor --version } elseif (Test-Path "$env:LOCALAPPDATA\\Programs\\cursor\\resources\\app\\bin\\cursor.cmd") { & "$env:LOCALAPPDATA\\Programs\\cursor\\resources\\app\\bin\\cursor.cmd" --version } elseif (Test-Path "$env:LOCALAPPDATA\\Programs\\cursor\\Cursor.exe") { exit 0 } elseif (Test-Path "$env:LOCALAPPDATA\\cursor\\Cursor.exe") { exit 0 } elseif (Test-Path "C:\\Program Files\\Cursor\\Cursor.exe") { exit 0 } else { exit 1 }',
    platform: 'windows',
    role: 'any'
  },
  {
    name: 'OpenSSH client available',
    cmd: 'if (Get-Command ssh -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }',
    platform: 'windows',
    role: 'client'
  }
];

function normalizeRole(role) {
  return role === 'server' ? 'host' : role;
}

function getChecks({ platform, role, agent, projectsDir }) {
  const normalizedRole = normalizeRole(role);
  const checks = BASE_CHECKS.filter(
    (c) => c.platform === platform && (c.role === normalizedRole || c.role === 'any')
  );
  if (normalizedRole === 'host') {
    const extraAgent = agentCheck(platform, agent);
    if (extraAgent) checks.push(extraAgent);
    const extraProjects = projectsCheck(platform, projectsDir);
    if (extraProjects) checks.push(extraProjects);
  }
  return checks;
}

function extractDetail(stdout) {
  if (!stdout) return null;
  const lines = stdout
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.includes('ERROR:') && !l.includes('True') && !l.includes('False'));
  if (lines.length === 0) return null;
  return lines[0].length <= 40 ? lines[0] : null;
}

async function validate({ platform, role, agent, projectsDir, dryRun = false }) {
  const normalizedRole = normalizeRole(role);
  heading(`Validating ${normalizedRole} setup on ${platform}${dryRun ? ' (dry run)' : ''}`);

  const relevant = getChecks({ platform, role: normalizedRole, agent, projectsDir });

  if (relevant.length === 0) {
    warn('No checks defined for this platform/role combination.');
    return { passed: 0, failed: 0, total: 0 };
  }

  let passed = 0;
  let failed = 0;

  for (const check of relevant) {
    if (dryRun) {
      dim(`  would check: ${check.name}`);
      continue;
    }
    const res = runFor(platform, check.cmd, { dryRun: false, silent: true });
    const isFalseOutput = res.stdout && res.stdout.trim() === 'False';

    if (res.ok && !isFalseOutput) {
      const detail = extractDetail(res.stdout);
      success(detail ? `${check.name} (${detail})` : check.name);
      passed++;
    } else {
      fail(check.name);
      failed++;
    }
  }

  if (!dryRun) {
    console.log();
    if (failed === 0) {
      success(`All ${passed} checks passed.`);
    } else {
      warn(`${passed} passed, ${failed} failed. Re-run "${CLI_NAME} ${normalizedRole} install" to fix missing pieces.`);
    }
    const ip = getLocalIp();
    if (ip && normalizedRole === 'host') {
      console.log();
      dim(`Detected host address (for client connections): ${ip}`);
    }
  }

  return { passed, failed, total: relevant.length };
}

module.exports = { validate, getChecks, extractDetail, BASE_CHECKS };
