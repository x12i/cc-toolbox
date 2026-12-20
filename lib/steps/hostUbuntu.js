'use strict';

const { getAgent, isCodingAgent } = require('../agents');
const { shQuote } = require('../quote');

function hostUbuntuSteps(ctx = {}) {
  const agent = getAgent(ctx.agent);
  const codingAgent = isCodingAgent(ctx.agent) ? agent : null;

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
    }
  ];

  if (codingAgent && codingAgent.npmPackage) {
    steps.push({
      name: `Install ${codingAgent.label}`,
      cmd: `sudo npm install -g ${codingAgent.npmPackage}`
    });
  } else if (codingAgent) {
    steps.push({
      name: `Install ${codingAgent.label}`,
      cmd: `echo "Install ${codingAgent.command} on this host, then re-run validate."`,
      optional: true,
      note: `HostPair cannot auto-install ${codingAgent.label}. Install ${codingAgent.command} on this host.`
    });
  }

  steps.push({
    name: 'Install Cursor IDE (snap, classic confinement)',
    cmd: 'if command -v snap >/dev/null 2>&1; then sudo snap install cursor --classic; else echo "snap not found, skipping"; exit 1; fi',
    optional: true,
    note: 'If snap is unavailable, download Cursor manually from https://cursor.com'
  });

  if (ctx.projectsDir) {
    steps.push({
      name: 'Create projects directory',
      cmd: `mkdir -p ${shQuote(ctx.projectsDir)}`
    });
  }

  return steps;
}

module.exports = hostUbuntuSteps;
