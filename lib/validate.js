'use strict';

const { heading, success, fail, warn, dim, runFor, log } = require('./utils');
const { getAgent, isCodingAgent } = require('./agents');
const { quoteFor } = require('./quote');
const { CLI_NAME } = require('./brand');
const { inspectSshScope, evaluateSshScope } = require('./ssh-scope');
const { detectConnectHost } = require('./connect-host');
const {
  defaultPowershellCheckCommands,
  npmShimsBlocked,
  preferredCliName,
  preferredAgentCommand,
  effectiveUserPolicy
} = require('./policy');

function agentInvoke(platform, agent, extraArgs) {
  const args = extraArgs.join(' ');
  if (platform === 'windows') {
    return [
      `if (Get-Command ${agent.command} -ErrorAction SilentlyContinue) { ${agent.command} ${args} }`,
      `elseif (Test-Path "$env:APPDATA\\npm\\${agent.command}.cmd") { & "$env:APPDATA\\npm\\${agent.command}.cmd" ${args} }`,
      ...(agent.windowsBinFallbacks || []).map((fallback) => `elseif (Test-Path "${fallback}") { & "${fallback}" ${args} }`),
      'else { exit 1 }'
    ].join(' ');
  }
  return `${agent.command} ${args} || (test -f "$HOME/.npm-global/bin/${agent.command}" && "$HOME/.npm-global/bin/${agent.command}" ${args}) || (test -f "/usr/local/bin/${agent.command}" && "/usr/local/bin/${agent.command}" ${args}) || (test -f "$HOME/.local/bin/${agent.command}" && "$HOME/.local/bin/${agent.command}" ${args})`;
}

function agentCheck(platform, agentId) {
  if (!isCodingAgent(agentId)) return null;
  const agent = getAgent(agentId);
  if (!agent) return null;
  return {
    name: `${agent.label} installed`,
    cmd: agentInvoke(platform, agent, ['--version']),
    platform,
    role: 'host'
  };
}

function agentLoginCheck(platform, agentId) {
  if (!isCodingAgent(agentId)) return null;
  const agent = getAgent(agentId);
  if (!agent || !agent.statusArgs || !agent.statusArgs.length) return null;
  return {
    name: `${agent.label} signed in`,
    kind: 'agent-login',
    agent,
    cmd: agentInvoke(platform, agent, agent.statusArgs),
    platform,
    role: 'host',
    loginHint: agent.loginHint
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
    const extraLogin = agentLoginCheck(platform, agent);
    if (extraLogin) checks.push(extraLogin);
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

function looksSensitive(text) {
  return /token|api[_-]?key|secret|bearer|sk-|eyJ/i.test(String(text || ''));
}

function parseClaudeSignedIn(stdout, ok) {
  try {
    const parsed = JSON.parse(String(stdout || '').trim());
    if (parsed && typeof parsed.loggedIn === 'boolean') return parsed.loggedIn;
  } catch (err) {
    // Fall through to exit-code handling without printing status text.
  }
  return !!ok;
}

function loginPassed(check, res) {
  if (check.agent && check.agent.statusKind === 'claude') {
    return parseClaudeSignedIn(res.stdout, res.ok);
  }
  return !!res.ok;
}

function record(result, name, ok, detail) {
  if (ok) {
    success(detail ? `${name} (${detail})` : name);
    result.passed++;
  } else {
    fail(name);
    result.failed++;
  }
}

async function validate({
  platform,
  role,
  agent,
  projectsDir,
  dryRun = false,
  allowAnySsh = false
} = {}) {
  const normalizedRole = normalizeRole(role);
  heading(`Validating ${normalizedRole} setup on ${platform}${dryRun ? ' (dry run)' : ''}`);

  const relevant = getChecks({ platform, role: normalizedRole, agent, projectsDir });
  const result = { passed: 0, failed: 0, total: relevant.length };

  if (relevant.length === 0 && !(normalizedRole === 'host' && (platform === 'windows' || platform === 'ubuntu'))) {
    warn('No checks defined for this platform/role combination.');
    return { passed: 0, failed: 0, total: 0 };
  }

  for (const check of relevant) {
    if (dryRun) {
      dim(`  would check: ${check.name}`);
      continue;
    }
    const res = runFor(platform, check.cmd, { dryRun: false, silent: true });
    if (check.kind === 'agent-login') {
      const signedIn = loginPassed(check, res);
      record(result, check.name, signedIn, signedIn ? 'signed in' : null);
      if (!signedIn) {
        dim(`  Sign in on this host with: ${check.loginHint}`);
      }
      continue;
    }
    const isFalseOutput = res.stdout && res.stdout.trim() === 'False';
    if (res.ok && !isFalseOutput) {
      const detail = extractDetail(res.stdout);
      record(result, check.name, true, detail && !looksSensitive(detail) ? detail : null);
    } else {
      record(result, check.name, false);
    }
  }

  if (!dryRun && normalizedRole === 'host') {
    const scope = inspectSshScope(platform);
    const evaluated = evaluateSshScope(scope, { allowAnySsh });
    for (const line of evaluated.reports) {
      log(line);
    }
    record(result, 'SSH allow scope', evaluated.ok);
    if (!evaluated.ok) {
      for (const failure of evaluated.failures) dim(`  ${failure}`);
    }

    if (platform === 'windows') {
      const agentInfo = isCodingAgent(agent) ? getAgent(agent) : null;
      const commands = defaultPowershellCheckCommands(agentInfo && agentInfo.command);
      const blocked = npmShimsBlocked(commands);
      const policy = effectiveUserPolicy();
      record(
        result,
        'Default PowerShell can run HostPair commands',
        !blocked,
        blocked ? null : (policy || 'ok')
      );
      if (blocked) {
        dim('  Default PowerShell blocks npm .ps1 shims.');
        dim(`  Use ${preferredCliName(CLI_NAME)} until host install can set CurrentUser RemoteSigned.`);
        if (agentInfo) {
          dim(`  Agent command that works in this session: ${preferredAgentCommand(agentInfo.command)}`);
        }
      }
    }

    const connect = detectConnectHost();
    if (connect.connectHost) {
      console.log();
      dim(`Connect host for clients: ${connect.connectHost}`);
    } else if (connect.error) {
      console.log();
      dim(connect.error);
    }
  }

  result.total = result.passed + result.failed;

  if (!dryRun) {
    console.log();
    if (result.failed === 0) {
      success(`All ${result.passed} checks passed.`);
    } else {
      warn(`${result.passed} passed, ${result.failed} failed. Re-run "${preferredCliName(CLI_NAME)} ${normalizedRole} install" to fix missing pieces.`);
    }
  }

  return result;
}

module.exports = {
  validate,
  getChecks,
  extractDetail,
  parseClaudeSignedIn,
  loginPassed,
  BASE_CHECKS
};
