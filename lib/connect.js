'use strict';

const { spawnSync } = require('child_process');
const { heading, info, warn, dim, getAugmentedEnv } = require('./utils');
const { getAgent, isCodingAgent, agentChoiceText } = require('./agents');
const { printConnectBrief } = require('./usecases');
const { CLI_NAME } = require('./brand');
const { shQuote, psQuote } = require('./quote');

function remoteShellCommand(remotePath, hostOs) {
  if (!remotePath || !hostOs) return null;
  if (hostOs === 'windows') {
    return `powershell -NoExit -Command "Set-Location -LiteralPath ${psQuote(remotePath)}"`;
  }
  if (hostOs === 'ubuntu') {
    return `cd -- ${shQuote(remotePath)} && exec "\${SHELL:-/bin/bash}" -l`;
  }
  return null;
}

/**
 * target: "user@host"
 * opts: { openCursor, remotePath, agent, hostOs }
 */
function connect(target, opts = {}) {
  if (!target || !target.includes('@')) {
    warn(`Usage: ${CLI_NAME} connect user@host [--config <file>] [--open-cursor] [--path <remote-path>] [--agent ${agentChoiceText()}]`);
    warn('Purpose: connect to work on projects that stay on the host, or open them in Cursor.');
    return { ok: false };
  }

  const remotePath = opts.remotePath || null;
  const hostOs = opts.hostOs || null;
  const landed = !!(remotePath && hostOs);
  const agent = isCodingAgent(opts.agent) ? getAgent(opts.agent) : null;
  printConnectBrief({ agent: opts.agent, openCursor: !!opts.openCursor, remotePath, landed });

  if (opts.openCursor) {
    heading(`Opening Cursor remote session to ${target}`);
    if (remotePath) info(`Folder: ${remotePath}`);
    dim('If Cursor does not open automatically, use it manually:');
    dim('  Ctrl+Shift+P -> "Remote-SSH: Connect to Host..." -> enter the target above.');

    let cursorArgs;
    if (remotePath) {
      const normalizedPath = remotePath.startsWith('/')
        ? remotePath
        : `/${remotePath.replace(/^~\//, '').replace(/\\/g, '/')}`;
      cursorArgs = ['--folder-uri', `vscode-remote://ssh-remote+${target}${normalizedPath}`];
    } else {
      cursorArgs = ['--remote', `ssh-remote+${target}`];
    }
    const res = spawnSync('cursor', cursorArgs, {
      stdio: 'inherit',
      shell: true,
      env: getAugmentedEnv()
    });
    if (res.error) {
      warn('Could not launch Cursor automatically (is it installed and on PATH?).');
      dim(`Tried: cursor ${cursorArgs.join(' ')}`);
      return { ok: false };
    }
    return { ok: res.status === 0 };
  }

  heading(`Connecting via SSH to ${target}`);
  if (remotePath) dim(`Remote project path: ${remotePath}`);
  if (agent) dim(`After login, run: ${agent.command}`);
  const remoteCommand = remoteShellCommand(remotePath, hostOs);
  const sshArgs = remoteCommand
    ? ['-t', target, remoteCommand]
    : (remotePath ? ['-t', target] : [target]);
  dim(`  $ ssh ${sshArgs.join(' ')}`);
  const res = spawnSync('ssh', sshArgs, {
    stdio: 'inherit',
    shell: true,
    env: getAugmentedEnv()
  });
  return { ok: !res.error && res.status === 0 };
}

module.exports = { connect, remoteShellCommand };
