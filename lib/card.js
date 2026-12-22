'use strict';

const os = require('os');
const { heading, log, dim } = require('./utils');
const { getLocalIps } = require('./detect');
const { getAgent, isCodingAgent, agentFlagValue } = require('./agents');
const { CLI_NAME } = require('./brand');
const { detectConnectHost } = require('./connect-host');
const { preferredCliName, preferredAgentCommand } = require('./policy');

function currentUser() {
  try {
    return os.userInfo().username;
  } catch (err) {
    return process.env.USERNAME || process.env.USER || null;
  }
}

function printConnectionCard({ role, agent, projectsDir, remotePaths, clientFile, settings = {} }) {
  const user = settings.sshUser || currentUser();
  const resolved = settings.connectHost
    ? { connectHost: settings.connectHost }
    : detectConnectHost();
  const connectHost = resolved.connectHost || '';
  const ips = getLocalIps();
  const agentInfo = getAgent(agent);
  const coding = isCodingAgent(agent) ? agentInfo : null;
  const ssh = getAgent('ssh');
  const paths = Array.isArray(remotePaths) ? remotePaths.filter(Boolean) : [];
  const cli = preferredCliName(CLI_NAME);

  heading(role === 'client' ? 'Client ready' : 'Host connection card');
  if (user) log(`SSH user: ${user}`);
  if (connectHost) log(`Connect host: ${connectHost}`);
  else if (resolved.error) dim(resolved.error);
  if (ips.length) {
    log('Detected addresses:');
    for (const item of ips) {
      dim(`  ${item.address}  (${item.interface})`);
    }
  }
  if (coding) {
    log(`Host agent: ${coding.label}`);
    log(`Purpose: ${coding.purpose}`);
    log(`After SSH, run: ${preferredAgentCommand(coding.command)}`);
    dim(`Sign in once on the host with: ${coding.loginHint}`);
  } else {
    log(`Host use case: ${ssh.label}`);
    log(`Purpose: ${ssh.purpose}`);
  }
  if (projectsDir) log(`Projects directory: ${projectsDir}`);
  if (paths.length === 1) log(`Remote project path: ${paths[0]}`);
  if (paths.length > 1) {
    log('Remote project paths:');
    for (const item of paths) dim(`  ${item}`);
  }

  const target = user && connectHost ? `${user}@${connectHost}` : 'user@host';
  const agentId = agentFlagValue(agent);
  const agentPart = agentId && agentId !== 'ssh' ? ` --agent ${agentId}` : '';
  const configPart = coding && coding.custom ? ' --config <client-case.json>' : '';
  const pathPart = paths.length === 1 ? ` --path ${paths[0]}` : (projectsDir && !paths.length ? ` --path ${projectsDir}` : '');
  log('');
  if (role === 'client') {
    log('Client commands:');
  } else {
    log('Client commands (run these on the client, not on this host):');
  }
  if (clientFile) {
    dim(`  ${cli} connect --config ${clientFile}`);
  }
  dim(`  ${cli} connect ${target}${agentPart}${configPart}${pathPart}`);
  dim(`  ssh ${target}`);
  if (role !== 'client' && !clientFile) {
    log('');
    dim(`Share remote project paths with: ${cli} host share --path <remote-path>`);
  }
}

module.exports = { printConnectionCard, currentUser };
