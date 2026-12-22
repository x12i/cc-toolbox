'use strict';

const HOST_COMMANDS = [
  { command: 'hostpair host install --projects-dir <projects-dir>', description: 'Install host tooling and optionally create the projects directory.', mutating: true },
  { command: 'hostpair host install --agent chatgpt --projects-dir <projects-dir>', description: 'Install a ChatGPT host and optionally create the projects directory.', mutating: true },
  { command: 'hostpair host install --agent claude --projects-dir <projects-dir>', description: 'Install a Claude host and optionally create the projects directory.', mutating: true },
  { command: 'hostpair host install --config <case-file.json>', description: 'Install the host from a local case file.', mutating: true },
  { command: 'hostpair host validate --projects-dir <projects-dir>', description: 'Check host tooling and print the connection card.', mutating: false },
  { command: 'hostpair host validate --agent chatgpt --projects-dir <projects-dir>', description: 'Check a ChatGPT host and print the connection card.', mutating: false },
  { command: 'hostpair host validate --agent claude --projects-dir <projects-dir>', description: 'Check a Claude host and print the connection card.', mutating: false },
  { command: 'hostpair host share --path <remote-path>', description: 'Write a client config with one remote project path.', mutating: true },
  { command: 'hostpair host share --agent chatgpt --path <remote-path>', description: 'Write a ChatGPT client config with one remote project path.', mutating: true },
  { command: 'hostpair host share --agent claude --path <remote-path>', description: 'Write a Claude client config with one remote project path.', mutating: true },
  { command: 'hostpair host share --ui', description: 'Open the host share UI and write the client config.', mutating: true },
  { command: 'codex login', description: 'Sign in to ChatGPT on the host', mutating: true, performer: 'human' },
  { command: 'claude', description: 'Sign in to Claude Code on the host', mutating: true, performer: 'human' }
];

const CLIENT_COMMANDS = [
  { command: 'hostpair client install', description: 'Install client SSH tooling on this workstation.', mutating: true },
  { command: 'hostpair client validate', description: 'Check client tooling on this workstation.', mutating: false },
  { command: 'hostpair connect --config hostpair-client.json', description: 'Connect with the client file from the host.', mutating: true },
  { command: 'hostpair connect --config hostpair-client.json --path <remote-path>', description: 'Connect with the client file and choose one remote project path.', mutating: true },
  { command: 'hostpair connect --config hostpair-client.json --open-cursor', description: 'Connect with the client file and open the remote folder in Cursor.', mutating: true },
  { command: 'hostpair connect --config hostpair-client.json --open-code', description: 'Connect with the client file and open the remote folder in VS Code.', mutating: true },
  { command: 'hostpair connect user@host --path <remote-path>', description: 'Connect to the host and open the remote project path.', mutating: true },
  { command: 'hostpair connect user@host --agent chatgpt --path <remote-path>', description: 'Connect to a ChatGPT host and open the remote project path.', mutating: true },
  { command: 'hostpair connect user@host --agent claude --path <remote-path>', description: 'Connect to a Claude host and open the remote project path.', mutating: true }
];

const SHARE_COMMANDS = [
  { command: 'hostpair host share --path <remote-path>', description: 'Write a client config with one remote project path.', mutating: true },
  { command: 'hostpair host share --ui', description: 'Open the host share UI and write the client config.', mutating: true }
];

function commandNames(commands) {
  return commands.map((item) => item.command);
}

function clientCommandsFor(useCase) {
  const id = String(useCase || '').trim().toLowerCase();
  if (!id || id === 'share') return CLIENT_COMMANDS;
  return CLIENT_COMMANDS.filter((item) => {
    const command = item.command;
    if (command.includes('--open-cursor')) return id === 'ssh';
    if (command.includes('--open-code')) return id === 'chatgpt' || id === 'claude';
    if (command.includes('--agent chatgpt')) return id === 'chatgpt';
    if (command.includes('--agent claude')) return id === 'claude';
    if (command === 'hostpair connect user@host --path <remote-path>') return id === 'ssh';
    return true;
  });
}

const hostpairManifest = {
  appId: 'hostpair',
  appName: 'HostPair',
  version: '2.3.0',
  defaultTransport: 'cli',
  cliTools: [
    {
      id: 'hostpair-cli',
      binary: 'hostpair',
      description: 'Pair an SSH host with clients so they can work on projects that stay on the host.',
      authHint: 'Stay on the machine in front of the person. Use the SSH user, host, and remote project paths from this record.',
      commands: [...HOST_COMMANDS, ...CLIENT_COMMANDS]
    }
  ],
  entities: {
    'host-setup': {
      displayName: 'Host setup',
      cliToolIds: ['hostpair-cli'],
      cliCommands: commandNames(HOST_COMMANDS),
      agentGuidelines: [
        'Stay on the host machine.',
        'Use only the host commands for this setup.',
        'Share the remote project paths, then leave the client file for the host person to send.',
        'Do not run client install or connect commands.',
        'Do not invent host names, users, or paths.'
      ],
      requiredPolicyTier: 'OPERATE'
    },
    'client-connect': {
      displayName: 'Client connection',
      cliToolIds: ['hostpair-cli'],
      cliCommands: commandNames(CLIENT_COMMANDS),
      agentGuidelines: [
        'Stay on the client workstation.',
        'Use the client file from the host person when it is available.',
        'If the file lists several remote project paths, choose one with --path.',
        'Use the remote editor named on this client guide.',
        'Do not sign in to ChatGPT or Claude on the client workstation.',
        'Do not run host install or host share commands.',
        'Do not invent host names, users, or paths.'
      ],
      requiredPolicyTier: 'OPERATE'
    },
    share: {
      displayName: 'Client config',
      cliToolIds: ['hostpair-cli'],
      cliCommands: commandNames(SHARE_COMMANDS),
      agentGuidelines: [
        'Stay on the host.',
        'Write the client file with the SSH user, connect host, agent, and remote project paths on this screen.',
        'Keep every remote project path that is currently listed.',
        'Do not invent host names, users, or paths.',
        'Do not run client install or connect commands.'
      ],
      requiredPolicyTier: 'OPERATE'
    }
  }
};

function commandsForKind(kind, useCase) {
  if (kind === 'host-setup') return commandNames(HOST_COMMANDS);
  if (kind === 'client-connect') return commandNames(clientCommandsFor(useCase));
  if (kind === 'share') return commandNames(SHARE_COMMANDS);
  return [];
}

function commandsForRole(role) {
  if (role === 'host') return commandsForKind('host-setup');
  if (role === 'client') return commandsForKind('client-connect');
  if (role === 'share') return commandsForKind('share');
  return [];
}

module.exports = {
  hostpairManifest,
  HOST_COMMANDS,
  CLIENT_COMMANDS,
  SHARE_COMMANDS,
  commandsForKind,
  commandsForRole,
  clientCommandsFor
};
