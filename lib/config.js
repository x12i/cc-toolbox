'use strict';

const fs = require('fs');
const path = require('path');
const { parseAgent, agentChoiceText } = require('./agents');

const ALLOWED_KEYS = [
  'role',
  'agent',
  'projectsDir',
  'sshUser',
  'connectHost',
  'remotePath',
  'remotePaths',
  'hostOs',
  'sshInterface',
  'sshLocalAddress',
  'sshRemoteAddress',
  'sshRemoteAddresses',
  'allowAnySsh',
  'allowAnyDevPorts'
];
const HOST_OS = ['ubuntu', 'windows'];

function normalizePathList(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(`${label} must be an array of remote project paths.`);
  }
  const paths = [];
  for (const item of value) {
    const text = String(item == null ? '' : item).trim();
    if (!text) continue;
    if (!paths.includes(text)) paths.push(text);
  }
  return paths;
}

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
    if (key === 'remotePaths') {
      config.remotePaths = normalizePathList(parsed.remotePaths, 'remotePaths');
      continue;
    }
    if (key === 'hostOs') {
      const hostOs = String(parsed.hostOs).trim().toLowerCase();
      if (!HOST_OS.includes(hostOs)) {
        throw new Error('Config hostOs must be ubuntu or windows.');
      }
      config.hostOs = hostOs;
      continue;
    }
    if (key === 'sshRemoteAddresses' || key === 'sshRemoteAddress') {
      const values = key === 'sshRemoteAddresses'
        ? normalizePathList(parsed.sshRemoteAddresses, 'sshRemoteAddresses')
        : [String(parsed.sshRemoteAddress).trim()].filter(Boolean);
      config.sshRemoteAddresses = [...new Set([...(config.sshRemoteAddresses || []), ...values])];
      continue;
    }
    if (key === 'allowAnySsh' || key === 'allowAnyDevPorts') {
      config[key] = parsed[key] === true || parsed[key] === 'true';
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
  if ((!config.remotePath || config.remotePath === '') && config.remotePaths && config.remotePaths.length) {
    config.remotePath = config.remotePaths[0];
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
  if (flags.connectHost) merged.connectHost = flags.connectHost;
  if (flags.hostOs) {
    const hostOs = String(flags.hostOs).trim().toLowerCase();
    if (!HOST_OS.includes(hostOs)) {
      throw new Error('Unknown --host-os value. Use ubuntu or windows.');
    }
    merged.hostOs = hostOs;
  }
  if (flags.sshInterface) merged.sshInterface = flags.sshInterface;
  if (flags.sshLocalAddress) merged.sshLocalAddress = flags.sshLocalAddress;
  if (flags.sshRemoteAddresses && flags.sshRemoteAddresses.length) {
    merged.sshRemoteAddresses = flags.sshRemoteAddresses.map((item) => String(item).trim()).filter(Boolean);
  }
  if (flags.allowAnySsh) merged.allowAnySsh = true;
  if (flags.allowAnyDevPorts) merged.allowAnyDevPorts = true;
  if (flags.remotePaths && flags.remotePaths.length) {
    merged.remotePaths = flags.remotePaths.map((item) => String(item).trim()).filter(Boolean);
    merged.remotePath = flags.remotePath || merged.remotePaths[merged.remotePaths.length - 1];
  } else if (flags.remotePath) {
    merged.remotePath = flags.remotePath;
  }
  return merged;
}

function resolveConnectTarget(explicitTarget, settings) {
  if (explicitTarget) return explicitTarget;
  if (settings.sshUser && settings.connectHost) {
    return `${settings.sshUser}@${settings.connectHost}`;
  }
  return null;
}

function offeredRemotePaths(settings = {}) {
  if (Array.isArray(settings.remotePaths) && settings.remotePaths.length) {
    return settings.remotePaths.slice();
  }
  if (settings.remotePath) return [settings.remotePath];
  return [];
}

module.exports = {
  ALLOWED_KEYS,
  HOST_OS,
  loadConfig,
  mergeSettings,
  resolveConnectTarget,
  offeredRemotePaths,
  normalizePathList
};
