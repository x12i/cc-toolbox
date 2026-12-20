'use strict';

const os = require('os');
const { heading, log, dim } = require('./utils');
const { getLocalIps } = require('./detect');
const { getAgent, isCodingAgent, agentFlagValue } = require('./agents');
const { CLI_NAME } = require('./brand');

function currentUser() {
  try {
    return os.userInfo().username;
  } catch (err) {
    return process.env.USERNAME || process.env.USER || null;
  }
}

function printConnectionCard({ role, agent, projectsDir, settings = {} }) {
  const user = settings.sshUser || currentUser();
  const hostname = settings.connectHost || os.hostname();
  const ips = getLocalIps();
  const agentInfo = getAgent(agent);
  const coding = isCodingAgent(agent) ? agentInfo : null;
  const ssh = getAgent('ssh');

  heading(role === 'client' ? 'Client ready' : 'Host connection card');
  if (user) log(`SSH user: ${user}`);
  if (hostname) log(`Host name: ${hostname}`);
  if (ips.length) {
    log('Detected addresses:');
    for (const item of ips) {
      dim(`  ${item.address}  (${item.interface})`);
    }
  }
  if (coding) {
    log(`Host agent: ${coding.label}`);
    log(`Purpose: ${coding.purpose}`);
    log(`After SSH, run: ${coding.command}`);
    dim(`Sign in once on the host with: ${coding.loginHint}`);
  } else {
    log(`Host use case: ${ssh.label}`);
    log(`Purpose: ${ssh.purpose}`);
  }
  if (projectsDir) log(`Projects directory: ${projectsDir}`);

  const target = user && hostname ? `${user}@${hostname}` : 'user@host';
  const agentId = agentFlagValue(agent);
  const agentPart = agentId && agentId !== 'ssh' ? ` --agent ${agentId}` : '';
  const configPart = coding && coding.custom ? ' --config <client-case.json>' : '';
  log('');
  log('From a client:');
  dim(`  ${CLI_NAME} connect ${target}${agentPart}${configPart}${projectsDir ? ` --path ${projectsDir}` : ''}`);
  dim(`  ssh ${target}`);
}

module.exports = { printConnectionCard, currentUser };
