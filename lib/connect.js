'use strict';

const { spawnSync } = require('child_process');
const { heading, info, warn, dim, getAugmentedEnv } = require('./utils');
const { getAgent, isCodingAgent, agentChoiceText } = require('./agents');
const { printConnectBrief } = require('./usecases');
const { CLI_NAME } = require('./brand');
const { shQuote, psQuote } = require('./quote');
const { isLocalTargetHost, targetHost } = require('./connect-host');

function inferHostOs(remotePath, hostOs) {
  if (hostOs === 'windows' || hostOs === 'ubuntu') return hostOs;
  const pathValue = String(remotePath || '').trim();
  if (!pathValue) return null;
  if (/^[A-Za-z]:[\\/]/.test(pathValue) || pathValue.startsWith('\\\\')) return 'windows';
  if (pathValue.startsWith('/')) return 'ubuntu';
  return null;
}

function hostNextStep(remotePath, agent) {
  if (agent && agent.command) {
    return remotePath
      ? `Stay in ${remotePath} and run ${agent.command}.`
      : `Stay in the project path and run ${agent.command}.`;
  }
  return remotePath ? `Stay in ${remotePath}.` : 'Stay in the project path.';
}

function remoteShellCommand(remotePath, hostOs, agent) {
  if (!remotePath || !hostOs) return null;
  if (hostOs === 'windows') {
    const next = hostNextStep(remotePath, agent).replace(/'/g, "''");
    return `powershell -NoProfile -ExecutionPolicy Bypass -NoExit -Command "Set-Location -LiteralPath ${psQuote(remotePath)}; Write-Host '${next}'"`;
  }
  if (hostOs === 'ubuntu') {
    const next = hostNextStep(remotePath, agent).replace(/'/g, `'\\''`);
    return `cd -- ${shQuote(remotePath)} && printf '%s\\n' '${next}' && exec "\${SHELL:-/bin/bash}" -l`;
  }
  return null;
}

function cdHint(remotePath, hostOs) {
  if (!remotePath) return null;
  if (hostOs === 'windows' || inferHostOs(remotePath) === 'windows') {
    return `Set-Location -LiteralPath ${remotePath}`;
  }
  return `cd -- ${remotePath}`;
}

/**
 * target: "user@host"
 * opts: { openCursor, openCode, remotePath, agent, hostOs }
 */
function remoteEditorArgs(target, remotePath) {
  if (remotePath) {
    const normalizedPath = remotePath.startsWith('/')
      ? remotePath
      : `/${remotePath.replace(/^~\//, '').replace(/\\/g, '/')}`;
    return ['--folder-uri', `vscode-remote://ssh-remote+${target}${normalizedPath}`];
  }
  return ['--remote', `ssh-remote+${target}`];
}

function openRemoteEditor(target, remotePath, editor) {
  heading(`Opening ${editor.name} remote session to ${target}`);
  if (remotePath) info(`Folder: ${remotePath}`);
  dim(`If ${editor.name} does not open automatically, use it manually:`);
  dim('  Ctrl+Shift+P -> "Remote-SSH: Connect to Host..." -> enter the target above.');

  const editorArgs = remoteEditorArgs(target, remotePath);
  const res = spawnSync(editor.bin, editorArgs, {
    stdio: 'inherit',
    shell: true,
    env: getAugmentedEnv()
  });
  if (res.error) {
    warn(`Could not launch ${editor.name} automatically (is it installed and on PATH?).`);
    dim(`Tried: ${editor.bin} ${editorArgs.join(' ')}`);
    return { ok: false };
  }
  return { ok: res.status === 0 };
}

function connect(target, opts = {}) {
  if (!target || !target.includes('@')) {
    warn(`Usage: ${CLI_NAME} connect user@host [--config <file>] [--open-cursor] [--open-code] [--path <remote-path>] [--host-os ubuntu|windows] [--agent ${agentChoiceText()}]`);
    warn('Purpose: connect to work on projects that stay on the host, or open them in Cursor or VS Code.');
    return { ok: false };
  }
  if (opts.openCursor && opts.openCode) {
    warn('Pass either --open-cursor or --open-code, not both.');
    return { ok: false };
  }
  if (isLocalTargetHost(targetHost(target))) {
    warn('This machine is the host. Connect from a client workstation instead of opening a second SSH session to this host.');
    return { ok: false };
  }

  const remotePath = opts.remotePath || null;
  const hostOs = inferHostOs(remotePath, opts.hostOs || null);
  const landed = !!(remotePath && hostOs);
  const agent = isCodingAgent(opts.agent) ? getAgent(opts.agent) : null;
  printConnectBrief({
    agent: opts.agent,
    openCursor: !!opts.openCursor,
    openCode: !!opts.openCode,
    remotePath,
    landed
  });

  if (opts.openCursor) {
    return openRemoteEditor(target, remotePath, { bin: 'cursor', name: 'Cursor' });
  }
  if (opts.openCode) {
    return openRemoteEditor(target, remotePath, { bin: 'code', name: 'VS Code' });
  }

  heading(`Connecting via SSH to ${target}`);
  if (remotePath) dim(`Remote project path: ${remotePath}`);
  if (remotePath && !hostOs) {
    warn('Host OS is unknown, so this session will not change directory.');
    dim(`After login: ${cdHint(remotePath, hostOs)}`);
  }
  if (agent && !landed) dim(`After login, run: ${agent.command}`);
  const remoteCommand = remoteShellCommand(remotePath, hostOs, agent);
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

module.exports = { connect, remoteShellCommand, inferHostOs, hostNextStep, cdHint };
