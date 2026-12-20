'use strict';

const os = require('os');
const { heading, log, dim } = require('./utils');
const { getLocalIps } = require('./detect');
const { getAgent } = require('./agents');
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

  heading(role === 'client' ? 'Client ready' : 'Host connection card');
  if (user) log(`SSH user: ${user}`);
  if (hostname) log(`Host name: ${hostname}`);
  if (ips.length) {
    log('Detected addresses:');
    for (const item of ips) {
      dim(`  ${item.address}  (${item.interface})`);
    }
  }
  if (agentInfo) {
    log(`Host agent: ${agentInfo.label}`);
    log(`Purpose: ${agentInfo.purpose}`);
    log(`After SSH, run: ${agentInfo.command}`);
    dim(`Sign in once on the host with: ${agentInfo.loginHint}`);
  }
  if (projectsDir) log(`Projects directory: ${projectsDir}`);

  const target = user && hostname ? `${user}@${hostname}` : 'user@host';
  log('');
  log('From a client:');
  dim(`  ${CLI_NAME} connect ${target}${agent ? ` --agent ${agent}` : ''}${projectsDir ? ` --path ${projectsDir}` : ''}`);
  dim(`  ssh ${target}`);
}

module.exports = { printConnectionCard, currentUser };
