'use strict';

const { getAgent, agentChoiceText } = require('../agents');
const { shQuote } = require('../quote');

function hostUbuntuSteps(ctx = {}) {
  const agent = getAgent(ctx.agent);
  if (!agent) {
    throw new Error(`Host install requires --agent ${agentChoiceText()} or a config file with agent.`);
  }

  const steps = [
    {
      name: 'Update package lists',
      cmd: 'sudo apt-get update -y'
    },
    {
      name: 'Install base packages (openssh-server, git, curl, build-essential)',
      cmd: 'sudo apt-get install -y openssh-server git curl build-essential'
    },
    {
      name: 'Enable and start SSH server',
      cmd: 'sudo systemctl enable ssh && sudo systemctl start ssh'
    },
    {
      name: 'Install Node.js LTS',
      cmd: 'if ! command -v node >/dev/null 2>&1; then curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash - && sudo apt-get install -y nodejs; else echo "Node.js is already installed"; fi'
    },
    {
      name: `Install ${agent.label}`,
      cmd: `sudo npm install -g ${agent.npmPackage}`
    },
    {
      name: 'Install Cursor IDE (snap, classic confinement)',
      cmd: 'if command -v snap >/dev/null 2>&1; then sudo snap install cursor --classic; else echo "snap not found, skipping"; exit 1; fi',
      optional: true,
      note: 'If snap is unavailable, download Cursor manually from https://cursor.com'
    }
  ];

  if (ctx.projectsDir) {
    steps.push({
      name: 'Create projects directory',
      cmd: `mkdir -p ${shQuote(ctx.projectsDir)}`
    });
  }

  return steps;
}

module.exports = hostUbuntuSteps;
