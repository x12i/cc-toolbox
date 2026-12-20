'use strict';

const { heading, log, dim } = require('./utils');
const { getAgent, isCodingAgent, listUseCases, agentChoiceText } = require('./agents');
const { CLI_NAME } = require('./brand');

function printAgents() {
  heading('Use cases');
  log('Connect to a host to work on projects that stay on that host. Name a coding agent when that CLI is signed in there.\n');
  for (const agent of listUseCases()) {
    log(`${agent.id}  ${agent.label}`);
    dim(`  Purpose: ${agent.purpose}`);
    if (agent.id === 'ssh') {
      dim(`  Host:    ${CLI_NAME} host install --projects-dir <projects-dir>`);
      dim(`  Share:   ${CLI_NAME} host share --path <remote-path>`);
      dim(`  Client:  ${CLI_NAME} connect --config hostpair-client.json`);
    } else {
      dim(`  Host:    ${CLI_NAME} host install --agent ${agent.id} --projects-dir <projects-dir>`);
      dim(`  Share:   ${CLI_NAME} host share --agent ${agent.id} --path <remote-path>`);
      dim(`  Client:  ${CLI_NAME} connect --config hostpair-client.json`);
    }
    dim(`  Then:    ${agent.afterConnect}`);
    log('');
  }
  log('Remote editors are a second connect purpose:');
  dim(`  ${CLI_NAME} connect user@host --open-cursor --path <remote-path>`);
  dim(`  ${CLI_NAME} connect user@host --open-code --path <remote-path>`);
  log('');
  log('To use another CLI, install it on the host, or name it in a local case file with id, command, and optional npmPackage.');
}

function describeConnect({ agent, openCursor, openCode, remotePath, landed }) {
  const agentInfo = getAgent(agent);
  const coding = isCodingAgent(agent) ? agentInfo : null;
  if (openCursor || openCode) {
    const editor = openCode ? 'VS Code' : 'Cursor';
    return {
      title: `Purpose: edit a host project in ${editor} over SSH`,
      detail: coding
        ? `The remote ${editor} window opens the host folder. After it connects, run ${coding.command} there.`
        : `The remote ${editor} window opens the host folder. Pass --agent if you also want the host coding-agent use case named.`,
      next: remotePath
        ? (coding ? `Work in ${remotePath} on the host, then run ${coding.command}.` : `Work in ${remotePath} on the host.`)
        : `Open the host project folder after ${editor} connects.`
    };
  }
  if (coding) {
    return {
      title: `Purpose: ${coding.connectPurpose}`,
      detail: coding.purpose,
      next: remotePath
        ? (landed
          ? `Work in ${remotePath} then run ${coding.command}`
          : `After login: cd ${remotePath} then run ${coding.command}`)
        : `After login: ${coding.afterConnect}`
    };
  }
  const ssh = getAgent('ssh');
  return {
    title: `Purpose: ${ssh.connectPurpose}`,
    detail: ssh.purpose,
    next: remotePath
      ? (landed
        ? `Work in ${remotePath} on the host.`
        : `After login: cd ${remotePath} then work in the host project.`)
      : `After login: ${ssh.afterConnect}`
  };
}

function printConnectBrief(opts) {
  const brief = describeConnect(opts);
  heading(brief.title);
  log(brief.detail);
  dim(brief.next);
  if (!opts.openCursor && !opts.openCode && !isCodingAgent(opts.agent)) {
    dim(`Named agents: ${agentChoiceText()}. Run: ${CLI_NAME} agents`);
  }
}

module.exports = { printAgents, describeConnect, printConnectBrief };
