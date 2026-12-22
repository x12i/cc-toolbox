'use strict';

/**
 * Built-in host use cases. Add a new coding agent here to ship another named preset.
 * Keep ids generic. Do not put machine names, users, or paths in this registry.
 */
const SSH_CASE = {
  id: 'ssh',
  label: 'SSH host',
  command: null,
  npmPackage: null,
  loginHint: null,
  aliases: ['generic'],
  purpose: 'Work on projects that stay on the host over SSH or Cursor.',
  hostPurpose: 'Turn this machine into an SSH host. Clients connect to work on projects that stay here.',
  connectPurpose: 'Connect so you can work on host projects over SSH.',
  afterConnect: 'cd <remote-path> then work in the host project',
  windowsPathDirs: [],
  windowsBinFallbacks: [],
  generic: true
};

const AGENTS = {
  chatgpt: {
    id: 'chatgpt',
    label: 'ChatGPT (Codex CLI)',
    command: 'codex',
    npmPackage: '@openai/codex',
    loginHint: 'codex login',
    statusArgs: ['login', 'status'],
    statusKind: 'codex',
    aliases: ['codex', 'openai', 'gpt'],
    purpose: 'Use ChatGPT on the host to inspect, edit, and run code in host projects.',
    hostPurpose: 'Turn this machine into a ChatGPT coding host. Clients SSH in and run Codex against projects that stay here.',
    connectPurpose: 'Connect so you can use the host ChatGPT session. After SSH, run codex in the remote project.',
    afterConnect: 'cd <remote-path> then run codex',
    windowsPathDirs: ['$env:LOCALAPPDATA\\Programs\\OpenAI\\Codex\\bin'],
    windowsBinFallbacks: ['$env:LOCALAPPDATA\\Programs\\OpenAI\\Codex\\bin\\codex.exe']
  },
  claude: {
    id: 'claude',
    label: 'Claude Code',
    command: 'claude',
    npmPackage: '@anthropic-ai/claude-code',
    loginHint: 'claude',
    statusArgs: ['auth', 'status'],
    statusKind: 'claude',
    aliases: ['claude-code', 'anthropic'],
    purpose: 'Use Claude Code on the host to inspect, edit, and run code in host projects.',
    hostPurpose: 'Turn this machine into a Claude coding host. Clients SSH in and run Claude Code against projects that stay here.',
    connectPurpose: 'Connect so you can use the host Claude Code session. After SSH, run claude in the remote project.',
    afterConnect: 'cd <remote-path> then run claude',
    windowsPathDirs: [],
    windowsBinFallbacks: []
  }
};

const CUSTOM_AGENT_KEYS = [
  'id',
  'label',
  'command',
  'npmPackage',
  'loginHint',
  'statusArgs',
  'statusKind',
  'purpose',
  'hostPurpose',
  'connectPurpose',
  'afterConnect',
  'windowsPathDirs',
  'windowsBinFallbacks'
];

const SAFE_TOKEN = /^[A-Za-z0-9._+-]+$/;
const SAFE_PACKAGE = /^(@[A-Za-z0-9._-]+\/)?[A-Za-z0-9._-]+$/;

function aliasMap() {
  const map = { ssh: 'ssh', generic: 'ssh' };
  for (const agent of Object.values(AGENTS)) {
    map[agent.id] = agent.id;
    for (const alias of agent.aliases || []) {
      map[alias] = agent.id;
    }
  }
  return map;
}

function normalizeAgent(value) {
  if (value == null || value === '') return null;
  if (typeof value === 'object') return null;
  const normalized = String(value).trim().toLowerCase();
  return aliasMap()[normalized] || null;
}

function requireToken(value, field) {
  const text = String(value || '').trim();
  if (!text) throw new Error(`Custom agent ${field} is required.`);
  if (!SAFE_TOKEN.test(text)) {
    throw new Error(`Custom agent ${field} must be a simple command name.`);
  }
  return text;
}

function optionalText(value) {
  if (value == null || value === '') return null;
  return String(value).trim();
}

function normalizeCustomAgent(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Custom agent must be a JSON object.');
  }
  const unknown = Object.keys(value).filter((key) => !CUSTOM_AGENT_KEYS.includes(key));
  if (unknown.length) {
    throw new Error(`Unknown custom agent keys: ${unknown.join(', ')}`);
  }

  const id = requireToken(value.id, 'id').toLowerCase();
  if (id === 'ssh' || id === 'generic' || AGENTS[id]) {
    throw new Error(`Custom agent id "${id}" is reserved. Use a built-in --agent value instead.`);
  }

  const command = requireToken(value.command, 'command');
  const label = optionalText(value.label) || id;
  const npmPackage = optionalText(value.npmPackage);
  if (npmPackage && !SAFE_PACKAGE.test(npmPackage)) {
    throw new Error('Custom agent npmPackage must be an npm package name.');
  }

  return {
    id,
    label,
    command,
    npmPackage,
    loginHint: optionalText(value.loginHint) || command,
    aliases: [],
    purpose: optionalText(value.purpose) || `Use ${label} on the host to work on host projects.`,
    hostPurpose: optionalText(value.hostPurpose) || `Turn this machine into a ${label} host. Clients SSH in and run ${command} against projects that stay here.`,
    connectPurpose: optionalText(value.connectPurpose) || `Connect so you can use ${label} on the host. After SSH, run ${command} in the remote project.`,
    afterConnect: optionalText(value.afterConnect) || `cd <remote-path> then run ${command}`,
    windowsPathDirs: Array.isArray(value.windowsPathDirs) ? value.windowsPathDirs.map(String) : [],
    windowsBinFallbacks: Array.isArray(value.windowsBinFallbacks) ? value.windowsBinFallbacks.map(String) : [],
    statusArgs: Array.isArray(value.statusArgs) ? value.statusArgs.map(String) : null,
    statusKind: optionalText(value.statusKind),
    custom: true
  };
}

function parseAgent(value) {
  if (value == null || value === '') return null;
  if (typeof value === 'object') return normalizeCustomAgent(value);
  const id = normalizeAgent(value);
  if (!id) return null;
  if (id === 'ssh') return 'ssh';
  return id;
}

function getAgent(value) {
  if (value == null || value === '') return null;
  if (typeof value === 'object') {
    return value.custom && value.command ? value : normalizeCustomAgent(value);
  }
  const id = normalizeAgent(value);
  if (!id) return null;
  if (id === 'ssh') return SSH_CASE;
  return AGENTS[id] || null;
}

function isGenericAgent(value) {
  const agent = getAgent(value);
  return !agent || agent.generic === true || agent.id === 'ssh';
}

function isCodingAgent(value) {
  const agent = getAgent(value);
  return !!(agent && agent.command && !agent.generic);
}

function agentIds() {
  return Object.keys(AGENTS);
}

function listAgents() {
  return agentIds().map((id) => AGENTS[id]);
}

function listUseCases() {
  return [SSH_CASE, ...listAgents()];
}

function agentChoiceText() {
  return ['ssh', ...agentIds()].join('|');
}

function agentFlagValue(agent) {
  if (!agent || typeof agent === 'object') return null;
  const id = normalizeAgent(agent) || String(agent);
  return id === 'ssh' ? 'ssh' : id;
}

module.exports = {
  AGENTS,
  SSH_CASE,
  CUSTOM_AGENT_KEYS,
  normalizeAgent,
  normalizeCustomAgent,
  parseAgent,
  getAgent,
  isGenericAgent,
  isCodingAgent,
  agentIds,
  listAgents,
  listUseCases,
  agentChoiceText,
  agentFlagValue
};
