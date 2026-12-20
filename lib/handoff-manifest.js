'use strict';

const HOST_COMMANDS = [
  'hostpair host install --projects-dir <projects-dir>',
  'hostpair host validate --projects-dir <projects-dir>',
  'hostpair host share --path <remote-path>',
  'hostpair host share --ui'
];

const CLIENT_COMMANDS = [
  'hostpair client install',
  'hostpair client validate',
  'hostpair connect --config hostpair-client.json',
  'hostpair connect user@host --path <remote-path>'
];

const hostpairManifest = {
  appId: 'hostpair',
  appName: 'HostPair',
  version: '2.2.0',
  defaultTransport: 'cli',
  cliTools: [
    {
      id: 'hostpair-cli',
      binary: 'hostpair',
      description: 'Pair an SSH host with clients so they can work on projects that stay on the host.',
      authHint: 'Use the SSH user and host from this page. Sign in to ChatGPT or Claude on the host when that agent is in use.',
      commands: [
        { command: HOST_COMMANDS[0], description: 'Install host tooling and optionally create the projects directory.', mutating: true },
        { command: HOST_COMMANDS[1], description: 'Check host tooling and print the connection card.', mutating: false },
        { command: HOST_COMMANDS[2], description: 'Write a client config with one or more remote project paths.', mutating: true },
        { command: HOST_COMMANDS[3], description: 'Open the host share UI and write the client config.', mutating: true },
        { command: CLIENT_COMMANDS[0], description: 'Install client SSH tooling on this workstation.', mutating: true },
        { command: CLIENT_COMMANDS[1], description: 'Check client tooling on this workstation.', mutating: false },
        { command: CLIENT_COMMANDS[2], description: 'Connect with the client file from the host.', mutating: true },
        { command: CLIENT_COMMANDS[3], description: 'Connect to the host and open the remote project path.', mutating: true }
      ]
    }
  ],
  entities: {
    guide: {
      displayName: 'HostPair guide',
      cliToolIds: ['hostpair-cli'],
      agentGuidelines: [
        'Stay on the role named on this page.',
        'Run commands on the machine in front of the person.',
        'Keep host setup and client setup on their own guides.'
      ],
      requiredPolicyTier: 'OPERATE'
    },
    share: {
      displayName: 'HostPair client config',
      cliToolIds: ['hostpair-cli'],
      cliCommands: HOST_COMMANDS,
      agentGuidelines: [
        'Stay on the host.',
        'Write the client file with the remote project paths on this page.',
        'Do not invent host names, users, or paths.'
      ],
      requiredPolicyTier: 'OPERATE'
    }
  }
};

function commandsForRole(role) {
  if (role === 'host' || role === 'share') return HOST_COMMANDS.slice();
  if (role === 'client') return CLIENT_COMMANDS.slice();
  return [];
}

module.exports = {
  hostpairManifest,
  HOST_COMMANDS,
  CLIENT_COMMANDS,
  commandsForRole
};
