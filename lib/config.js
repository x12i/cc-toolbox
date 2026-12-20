'use strict';

const fs = require('fs');
const path = require('path');
const { parseAgent, agentChoiceText } = require('./agents');

const ALLOWED_KEYS = ['role', 'agent', 'projectsDir', 'sshUser', 'connectHost', 'remotePath'];

function loadConfig(filePath) {
  if (!filePath) return {};
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Config file not found: ${filePath}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  } catch (err) {
    throw new Error(`Config file is not valid JSON: ${filePath}`);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Config file must be a JSON object.');
  }
  const unknown = Object.keys(parsed).filter((key) => !ALLOWED_KEYS.includes(key));
  if (unknown.length) {
    throw new Error(`Unknown config keys: ${unknown.join(', ')}`);
  }
  const config = {};
  for (const key of ALLOWED_KEYS) {
    if (parsed[key] == null || parsed[key] === '') continue;
    if (key === 'agent') {
      config.agent = parsed.agent;
      continue;
    }
    config[key] = String(parsed[key]).trim();
  }
  if (config.role && !['host', 'server', 'client'].includes(config.role)) {
    throw new Error('Config role must be host, server, or client.');
  }
  if (config.agent != null) {
    const agent = parseAgent(config.agent);
    if (!agent) {
      throw new Error(`Config agent must be ${agentChoiceText()}, or a custom agent object with id and command.`);
    }
    config.agent = agent;
  }
  return config;
}

function mergeSettings(config, flags) {
  const merged = { ...config };
  if (flags.agent) {
    const agent = parseAgent(flags.agent);
    if (!agent || typeof agent === 'object') {
      throw new Error(`Unknown --agent value "${flags.agent}". Use ${agentChoiceText()}. Name a custom agent in --config.`);
    }
    merged.agent = agent;
  }
  if (flags.projectsDir) merged.projectsDir = flags.projectsDir;
  if (flags.remotePath) merged.remotePath = flags.remotePath;
  return merged;
}

function resolveConnectTarget(explicitTarget, settings) {
  if (explicitTarget) return explicitTarget;
  if (settings.sshUser && settings.connectHost) {
    return `${settings.sshUser}@${settings.connectHost}`;
  }
  return null;
}

module.exports = {
  ALLOWED_KEYS,
  loadConfig,
  mergeSettings,
  resolveConnectTarget
};
