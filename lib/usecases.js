'use strict';

const { heading, log, dim, warn } = require('./utils');
const { getAgent, listAgents, agentChoiceText } = require('./agents');
const { CLI_NAME } = require('./brand');

function printAgents() {
  heading('Use cases');
  log('Connect to a host to work on projects that stay on that host, using the coding agent already signed in there.\n');
  for (const agent of listAgents()) {
    log(`${agent.id}  ${agent.label}`);
    dim(`  Purpose: ${agent.purpose}`);
    dim(`  Host:    ${CLI_NAME} host install --agent ${agent.id} --projects-dir <projects-dir>`);
    dim(`  Client:  ${CLI_NAME} connect user@host --agent ${agent.id} --path <remote-path>`);
    dim(`  Then:    ${agent.afterConnect}`);
    log('');
  }
  log('Cursor remote editing is a second connect purpose:');
  dim(`  ${CLI_NAME} connect user@host --open-cursor --path <remote-path>`);
  log('');
  log('To add another agent later, register it in the CLI agent list and give it the same host/client use-case fields.');
}

function describeConnect({ agent, openCursor, remotePath }) {
  const agentInfo = getAgent(agent);
  if (openCursor) {
    return {
      title: 'Purpose: edit a host project in Cursor over SSH',
      detail: agentInfo
        ? `The remote Cursor window opens the host folder. The host agent for this case is ${agentInfo.label}.`
        : 'The remote Cursor window opens the host folder. Pass --agent if you also want the host coding-agent use case named.',
      next: remotePath ? `Work in ${remotePath} on the host.` : 'Open the host project folder after Cursor connects.'
    };
  }
  if (agentInfo) {
    return {
      title: `Purpose: ${agentInfo.connectPurpose}`,
      detail: agentInfo.purpose,
      next: remotePath
        ? `After login: cd ${remotePath} then run ${agentInfo.command}`
        : `After login: ${agentInfo.afterConnect}`
    };
  }
  return {
    title: 'Purpose: SSH to the host and work on host projects',
    detail: `Name the use case with --agent ${agentChoiceText()} so the session tells you which host agent to run.`,
    next: 'After login, change into the remote project and start the host agent.'
  };
}

function printConnectBrief(opts) {
  const brief = describeConnect(opts);
  heading(brief.title);
  log(brief.detail);
  dim(brief.next);
  if (!opts.agent && !opts.openCursor) {
    warn(`Available use cases: ${agentChoiceText()}. Run: ${CLI_NAME} agents`);
  }
}

module.exports = { printAgents, describeConnect, printConnectBrief };
