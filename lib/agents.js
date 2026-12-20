'use strict';

/**
 * Built-in host agents. Add a new coding agent here to extend cc-toolbox.
 * Keep ids generic. Do not put machine names, users, or paths in this registry.
 */
const AGENTS = {
  chatgpt: {
    id: 'chatgpt',
    label: 'ChatGPT (Codex CLI)',
    command: 'codex',
    npmPackage: '@openai/codex',
    loginHint: 'codex login',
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
    aliases: ['claude-code', 'anthropic'],
    purpose: 'Use Claude Code on the host to inspect, edit, and run code in host projects.',
    hostPurpose: 'Turn this machine into a Claude coding host. Clients SSH in and run Claude Code against projects that stay here.',
    connectPurpose: 'Connect so you can use the host Claude Code session. After SSH, run claude in the remote project.',
    afterConnect: 'cd <remote-path> then run claude',
    windowsPathDirs: [],
    windowsBinFallbacks: []
  }
};

function aliasMap() {
  const map = {};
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
  const normalized = String(value).trim().toLowerCase();
  return aliasMap()[normalized] || null;
}

function getAgent(value) {
  const id = normalizeAgent(value);
  return id ? AGENTS[id] : null;
}

function agentIds() {
  return Object.keys(AGENTS);
}

function listAgents() {
  return agentIds().map((id) => AGENTS[id]);
}

function agentChoiceText() {
  return agentIds().join('|');
}

module.exports = {
  AGENTS,
  normalizeAgent,
  getAgent,
  agentIds,
  listAgents,
  agentChoiceText
};
