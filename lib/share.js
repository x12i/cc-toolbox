'use strict';

const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { heading, info, warn, log, dim } = require('./utils');
const { getLocalIps, detectPlatform } = require('./detect');
const { currentUser, printConnectionCard } = require('./card');
const { detectConnectHost } = require('./connect-host');
const { preferredCliName } = require('./policy');
const { agentFlagValue } = require('./agents');
const { CLI_NAME } = require('./brand');
const { HOST_OS, normalizePathList } = require('./config');

const DEFAULT_OUT = 'hostpair-client.json';
const UI_DIR = path.join(__dirname, 'share-ui');

function hostOsForShare(explicitOs) {
  const detected = explicitOs || detectPlatform();
  if (detected === 'windows') return 'windows';
  if (detected === 'mac') return null;
  if (HOST_OS.includes(detected) || detected === 'linux-other' || detected === 'ubuntu') return 'ubuntu';
  return null;
}

function clientGuideUrl(agent) {
  const id = agentFlagValue(agent);
  if (id === 'chatgpt') return 'https://download.x12i.com/hostpair/client-chatgpt.html';
  if (id === 'claude') return 'https://download.x12i.com/hostpair/client-claude.html';
  return 'https://download.x12i.com/hostpair/client-ssh.html';
}

function agentForClient(agent) {
  if (!agent || agent === 'ssh') return 'ssh';
  if (typeof agent === 'object') {
    const copy = {
      id: agent.id,
      label: agent.label,
      command: agent.command
    };
    if (agent.npmPackage) copy.npmPackage = agent.npmPackage;
    if (agent.loginHint) copy.loginHint = agent.loginHint;
    return copy;
  }
  return agentFlagValue(agent) || 'ssh';
}

function collectSharePaths({ remotePaths, remotePath, projectsDir }) {
  const listed = Array.isArray(remotePaths) ? remotePaths : [];
  if (listed.length) return normalizePathList(listed, 'remotePaths');
  if (remotePath) return [String(remotePath).trim()].filter(Boolean);
  if (projectsDir) return [String(projectsDir).trim()].filter(Boolean);
  return [];
}

function shareDefaults(settings = {}, args = {}) {
  const user = settings.sshUser || currentUser();
  const hostname = os.hostname();
  const resolved = detectConnectHost(args.connectHost || settings.connectHost);
  const connectHost = resolved.connectHost || '';
  const ips = getLocalIps();
  const remotePaths = collectSharePaths({
    remotePaths: args.remotePaths && args.remotePaths.length ? args.remotePaths : settings.remotePaths,
    remotePath: args.remotePath || settings.remotePath,
    projectsDir: settings.projectsDir
  });
  return {
    sshUser: user || '',
    hostname,
    connectHost: connectHost || '',
    connectHostError: resolved.error || '',
    connectHostCandidates: resolved.candidates || (resolved.scope && resolved.scope.acceptedAddresses) || [],
    addresses: ips,
    agent: settings.agent || 'ssh',
    remotePaths,
    projectsDir: settings.projectsDir || '',
    hostOs: hostOsForShare(args.os),
    outFile: args.out || DEFAULT_OUT,
    clientGuide: clientGuideUrl(settings.agent)
  };
}

function buildClientConfig(input) {
  const remotePaths = normalizePathList(input.remotePaths || [], 'remotePaths');
  if (!remotePaths.length) {
    throw new Error('Pass at least one remote project path with --path, or open the share UI.');
  }
  if (!input.sshUser) throw new Error('SSH user is required to share a client config.');
  if (!input.connectHost) throw new Error('Connect host is required to share a client config.');
  const config = {
    role: 'client',
    agent: agentForClient(input.agent),
    sshUser: String(input.sshUser).trim(),
    connectHost: String(input.connectHost).trim(),
    remotePath: remotePaths[0]
  };
  if (remotePaths.length > 1) config.remotePaths = remotePaths;
  if (!input.hostOs || !HOST_OS.includes(input.hostOs)) {
    throw new Error('Host OS is required to share a client config.');
  }
  config.hostOs = input.hostOs;
  return config;
}

function writeClientConfig(filePath, config) {
  const resolved = path.resolve(filePath || DEFAULT_OUT);
  fs.writeFileSync(resolved, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
  return resolved;
}

function printShareResult({ filePath, config, projectsDir, agent }) {
  printConnectionCard({
    role: 'host',
    agent,
    projectsDir,
    remotePaths: config.remotePaths || [config.remotePath],
    clientFile: path.basename(filePath),
    settings: {
      sshUser: config.sshUser,
      connectHost: config.connectHost
    }
  });
  log('');
  info('Send this client file to the client:');
  dim(`  ${filePath}`);
  log('Client guide:');
  dim(`  ${clientGuideUrl(agent)}`);
  log('Client commands (run these on the client, not on this host):');
  dim(`  ${preferredCliName(CLI_NAME)} connect --config ${path.basename(filePath)}`);
}

function contentType(filePath) {
  if (filePath.endsWith('.css')) return 'text/css; charset=utf-8';
  if (filePath.endsWith('.js')) return 'text/javascript; charset=utf-8';
  if (filePath.endsWith('.html')) return 'text/html; charset=utf-8';
  return 'application/octet-stream';
}

function send(res, status, body, type) {
  const payload = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
  res.writeHead(status, {
    'content-type': type || 'text/plain; charset=utf-8',
    'content-length': payload.length,
    'cache-control': 'no-store'
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function safeUiFile(urlPath) {
  const relative = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const resolved = path.normalize(path.join(UI_DIR, relative));
  if (!resolved.startsWith(UI_DIR)) return null;
  return resolved;
}

function openBrowser(url) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
      return;
    }
    const command = process.platform === 'darwin' ? 'open' : 'xdg-open';
    spawn(command, [url], { detached: true, stdio: 'ignore' }).unref();
  } catch (err) {
    warn(`Open this share page yourself: ${url}`);
  }
}

function startShareUi({ defaults, settings, outFile }) {
  const state = {
    defaults,
    settings,
    outFile: outFile || defaults.outFile || DEFAULT_OUT
  };

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (req.method === 'GET' && url.pathname === '/api/defaults') {
        send(res, 200, JSON.stringify(state.defaults), 'application/json; charset=utf-8');
        return;
      }
      if (req.method === 'POST' && url.pathname === '/api/share') {
        const raw = await readBody(req);
        const body = raw ? JSON.parse(raw) : {};
        const config = buildClientConfig({
          sshUser: body.sshUser,
          connectHost: body.connectHost,
          agent: body.agent || state.settings.agent,
          remotePaths: body.remotePaths,
          hostOs: state.defaults.hostOs
        });
        const filePath = writeClientConfig(body.outFile || state.outFile, config);
        printShareResult({
          filePath,
          config,
          projectsDir: state.settings.projectsDir,
          agent: state.settings.agent
        });
        send(res, 200, JSON.stringify({
          filePath,
          config,
          clientGuide: clientGuideUrl(state.settings.agent),
          connectCommand: `${CLI_NAME} connect --config ${path.basename(filePath)}`
        }), 'application/json; charset=utf-8');
        return;
      }
      if (req.method !== 'GET') {
        send(res, 405, 'Method not allowed');
        return;
      }
      const filePath = safeUiFile(url.pathname);
      if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        send(res, 404, 'Not found');
        return;
      }
      send(res, 200, fs.readFileSync(filePath), contentType(filePath));
    } catch (err) {
      send(res, 400, err.message || String(err));
    }
  });

  return new Promise((resolve, reject) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const url = `http://127.0.0.1:${address.port}/`;
      resolve({ server, url, port: address.port });
    });
    server.on('error', reject);
  });
}

async function shareHost(settings, args) {
  const defaults = shareDefaults(settings, args);
  if (args.ui) {
    heading('HOST SHARE');
    log('Confirm the SSH user, connect host, and remote project paths. Then send the client file.');
    const ui = await startShareUi({
      defaults,
      settings,
      outFile: defaults.outFile
    });
    info(`Share UI: ${ui.url}`);
    dim('Leave this command running while you use the page. Press Ctrl+C when you are done.');
    if (!args.noOpen) openBrowser(ui.url);
    return ui;
  }

  if (!defaults.connectHost) {
    throw new Error(defaults.connectHostError || 'Pass --connect-host with the address clients should use.');
  }
  const config = buildClientConfig({
    sshUser: defaults.sshUser,
    connectHost: defaults.connectHost,
    agent: settings.agent,
    remotePaths: defaults.remotePaths,
    hostOs: defaults.hostOs
  });
  const filePath = writeClientConfig(defaults.outFile, config);
  heading('HOST SHARE');
  printShareResult({
    filePath,
    config,
    projectsDir: settings.projectsDir,
    agent: settings.agent
  });
  return { filePath, config };
}

module.exports = {
  DEFAULT_OUT,
  hostOsForShare,
  clientGuideUrl,
  collectSharePaths,
  shareDefaults,
  buildClientConfig,
  writeClientConfig,
  printShareResult,
  startShareUi,
  shareHost
};
