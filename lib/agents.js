'use strict';

const AGENTS = {
  chatgpt: {
    id: 'chatgpt',
    label: 'ChatGPT (Codex CLI)',
    command: 'codex',
    npmPackage: '@openai/codex',
    loginHint: 'codex login'
  },
  claude: {
    id: 'claude',
    label: 'Claude Code',
    command: 'claude',
    npmPackage: '@anthropic-ai/claude-code',
    loginHint: 'claude'
  }
};

function normalizeAgent(value) {
  if (value == null || value === '') return null;
  const normalized = String(value).trim().toLowerCase();
  if (normalized === 'codex' || normalized === 'openai') return 'chatgpt';
  if (normalized === 'claude-code' || normalized === 'anthropic') return 'claude';
  if (AGENTS[normalized]) return normalized;
  return null;
}

function getAgent(value) {
  const id = normalizeAgent(value);
  return id ? AGENTS[id] : null;
}

function agentIds() {
  return Object.keys(AGENTS);
}

module.exports = { AGENTS, normalizeAgent, getAgent, agentIds };
