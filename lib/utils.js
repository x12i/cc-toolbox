'use strict';

const { spawnSync } = require('child_process');
const readline = require('readline');

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
  bold: '\x1b[1m'
};

function log(msg = '') {
  console.log(msg);
}
function heading(msg) {
  console.log(`\n${colors.bold}${colors.cyan}${msg}${colors.reset}`);
}
function info(msg) {
  console.log(`${colors.cyan}${msg}${colors.reset}`);
}
function success(msg) {
  console.log(`${colors.green}\u2713 ${msg}${colors.reset}`);
}
function warn(msg) {
  console.log(`${colors.yellow}\u26a0 ${msg}${colors.reset}`);
}
function fail(msg) {
  console.log(`${colors.red}\u2717 ${msg}${colors.reset}`);
}
function dim(msg) {
  console.log(`${colors.gray}${msg}${colors.reset}`);
}

function getAugmentedEnv() {
  const env = { ...process.env };
  if (process.platform === 'win32') {
    const extraPaths = [
      process.env.APPDATA ? `${process.env.APPDATA}\\npm` : null,
      process.env.LOCALAPPDATA ? `${process.env.LOCALAPPDATA}\\Programs\\OpenAI\\Codex\\bin` : null,
      process.env.LOCALAPPDATA ? `${process.env.LOCALAPPDATA}\\Programs\\cursor\\resources\\app\\bin` : null,
      process.env.LOCALAPPDATA ? `${process.env.LOCALAPPDATA}\\Programs\\cursor\\bin` : null,
      process.env.LOCALAPPDATA ? `${process.env.LOCALAPPDATA}\\cursor\\bin` : null,
      process.env.LOCALAPPDATA ? `${process.env.LOCALAPPDATA}\\Programs\\Microsoft VS Code\\bin` : null,
      'C:\\Program Files\\Cursor\\bin',
      'C:\\Program Files\\Microsoft VS Code\\bin',
      'C:\\Program Files\\nodejs',
      'C:\\Program Files\\Git\\cmd',
      'C:\\git\\cmd'
    ].filter(Boolean);

    const currentPath = env.PATH || env.Path || '';
    const currentList = currentPath.split(';');
    for (const p of extraPaths) {
      if (!currentList.includes(p)) {
        currentList.unshift(p);
      }
    }
    env.PATH = currentList.join(';');
    env.Path = env.PATH;
  } else {
    const extraPaths = [
      '/usr/local/bin',
      '/usr/bin',
      '/bin',
      '/snap/bin',
      '/Applications/Visual Studio Code.app/Contents/Resources/app/bin',
      '/usr/share/code/bin',
      process.env.HOME ? `${process.env.HOME}/.local/bin` : null,
      process.env.HOME ? `${process.env.HOME}/.npm-global/bin` : null
    ].filter(Boolean);

    const currentPath = env.PATH || '';
    const currentList = currentPath.split(':');
    for (const p of extraPaths) {
      if (!currentList.includes(p)) {
        currentList.unshift(p);
      }
    }
    env.PATH = currentList.join(':');
  }
  return env;
}

/**
 * Run a shell command on Linux/macOS (bash -c "...").
 * Returns { ok, code, stdout, stderr }
 */
function runShell(cmd, { dryRun = false, silent = false } = {}) {
  if (dryRun) {
    dim(`  $ ${cmd}`);
    return { ok: true, code: 0, dryRun: true };
  }
  const res = spawnSync('bash', ['-lc', cmd], {
    stdio: silent ? 'pipe' : 'inherit',
    encoding: 'utf8',
    env: getAugmentedEnv()
  });
  return {
    ok: res.status === 0,
    code: res.status,
    stdout: res.stdout,
    stderr: res.stderr
  };
}

/**
 * Run a PowerShell command on Windows.
 * Returns { ok, code, stdout, stderr }
 */
function runPowershell(cmd, { dryRun = false, silent = false } = {}) {
  if (dryRun) {
    dim(`  PS> ${cmd}`);
    return { ok: true, code: 0, dryRun: true };
  }
  const res = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', cmd],
    {
      stdio: silent ? 'pipe' : 'inherit',
      encoding: 'utf8',
      env: getAugmentedEnv()
    }
  );
  return {
    ok: res.status === 0,
    code: res.status,
    stdout: res.stdout,
    stderr: res.stderr
  };
}

/**
 * Run a command appropriate for the given platform.
 * platform: 'ubuntu' | 'windows' | 'mac'
 */
function runFor(platform, cmd, opts = {}) {
  if (platform === 'windows') return runPowershell(cmd, opts);
  return runShell(cmd, opts); // ubuntu + mac both use bash
}

function confirm(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(`${question} [y/N] `, (answer) => {
      rl.close();
      resolve(/^y(es)?$/i.test(answer.trim()));
    });
  });
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(String(answer || '').trim());
    });
  });
}

module.exports = {
  colors,
  log,
  heading,
  info,
  success,
  warn,
  fail,
  dim,
  getAugmentedEnv,
  runShell,
  runPowershell,
  runFor,
  confirm,
  ask
};
