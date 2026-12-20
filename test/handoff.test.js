'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { hostpairManifest, commandsForKind } = require('../lib/handoff-manifest');

const root = path.join(__dirname, '..');
const workPages = [
  'host-ssh.html',
  'host-chatgpt.html',
  'host-claude.html',
  'client-ssh.html',
  'client-chatgpt.html',
  'client-claude.html'
];
const chooserPages = [
  'index.html',
  'host.html',
  'client.html',
  'ssh.html',
  'chatgpt.html',
  'claude.html',
  'another-agent.html'
];

describe('page handoff', () => {
  it('delegates host setup with host tools and the matching client guide', async () => {
    const { renderHandoff } = await import('@x12i/handoff-client');
    const file = await renderHandoff({
      appId: 'hostpair',
      orgId: 'hostpair',
      workspaceId: 'hostpair-guides',
      delegatedBy: 'hostpair-page',
      delegatedByKind: 'human',
      policyTier: 'OPERATE',
      manifest: hostpairManifest,
      allowCommands: commandsForKind('host-setup'),
      subject: { app: 'hostpair', kind: 'host-setup', id: 'host-ssh' },
      subjectLabel: 'SSH host setup',
      related: [{ role: 'client-guide', app: 'hostpair', kind: 'client-connect', id: 'client-ssh' }],
      userInstruction: 'Install this host, then share the remote project paths.',
      contextSnapshot: {
        role: 'host',
        useCase: 'ssh',
        steps: [{ heading: '3. Share the remote project paths', commands: ['hostpair host share --path <remote-path>'] }]
      }
    });
    assert.match(file.markdown, /hostpair:host-setup:host-ssh/);
    assert.match(file.markdown, /client-guide hostpair:client-connect:client-ssh/);
    assert.match(file.markdown, /hostpair host share --path <remote-path>/);
    assert.match(file.markdown, /Install this host, then share the remote project paths/);
    assert.doesNotMatch(file.markdown, /hostpair client install/);
    assert.doesNotMatch(file.markdown, /hostpair connect/);
  });

  it('delegates a client connection with client tools and the client config', async () => {
    const { renderHandoff } = await import('@x12i/handoff-client');
    const file = await renderHandoff({
      appId: 'hostpair',
      orgId: 'hostpair',
      workspaceId: 'hostpair-guides',
      delegatedBy: 'hostpair-page',
      delegatedByKind: 'human',
      policyTier: 'OPERATE',
      manifest: hostpairManifest,
      allowCommands: commandsForKind('client-connect'),
      subject: { app: 'hostpair', kind: 'client-connect', id: 'client-ssh' },
      subjectLabel: 'SSH client connection',
      related: [{ role: 'config', app: 'hostpair', kind: 'share', id: 'client-config' }],
      userInstruction: 'Connect with the client file from the host.',
      contextSnapshot: { role: 'client', useCase: 'ssh' }
    });
    assert.match(file.markdown, /hostpair:client-connect:client-ssh/);
    assert.match(file.markdown, /config hostpair:share:client-config/);
    assert.match(file.markdown, /hostpair connect --config hostpair-client.json/);
    assert.doesNotMatch(file.markdown, /hostpair host install/);
    assert.doesNotMatch(file.markdown, /hostpair host share/);
  });

  it('delegates the share record with the remote project paths on screen', async () => {
    const { renderHandoff } = await import('@x12i/handoff-client');
    const file = await renderHandoff({
      appId: 'hostpair',
      orgId: 'hostpair',
      workspaceId: 'hostpair-guides',
      delegatedBy: 'hostpair-page',
      delegatedByKind: 'human',
      policyTier: 'OPERATE',
      manifest: hostpairManifest,
      allowCommands: commandsForKind('share'),
      subject: { app: 'hostpair', kind: 'share', id: 'client-config' },
      subjectLabel: 'client config',
      related: [{ role: 'client-guide', app: 'hostpair', kind: 'client-connect', id: 'client-ssh' }],
      userInstruction: 'Write the client file with the paths on this screen.',
      contextSnapshot: {
        role: 'host',
        sshUser: '<user>',
        connectHost: '<host>',
        remotePaths: ['<remote-path-1>', '<remote-path-2>']
      }
    });
    assert.match(file.markdown, /hostpair:share:client-config/);
    assert.match(file.markdown, /<remote-path-1>/);
    assert.match(file.markdown, /<remote-path-2>/);
    assert.match(file.markdown, /hostpair host share --path <remote-path>/);
    assert.doesNotMatch(file.markdown, /hostpair client install/);
    assert.doesNotMatch(file.markdown, /hostpair connect --config/);
  });

  it('offers VS Code on ChatGPT and Claude clients, and Cursor on SSH clients', async () => {
    const { renderHandoff } = await import('@x12i/handoff-client');
    const chatgpt = await renderHandoff({
      appId: 'hostpair',
      orgId: 'hostpair',
      workspaceId: 'hostpair-guides',
      delegatedBy: 'hostpair-page',
      delegatedByKind: 'human',
      policyTier: 'OPERATE',
      manifest: hostpairManifest,
      allowCommands: commandsForKind('client-connect', 'chatgpt'),
      subject: { app: 'hostpair', kind: 'client-connect', id: 'client-chatgpt' },
      subjectLabel: 'ChatGPT client connection',
      userInstruction: 'Connect with Codex, or open the remote folder in VS Code.',
      contextSnapshot: { role: 'client', useCase: 'chatgpt' }
    });
    assert.match(chatgpt.markdown, /--open-code/);
    assert.match(chatgpt.markdown, /--agent chatgpt/);
    assert.doesNotMatch(chatgpt.markdown, /--open-cursor/);
    assert.doesNotMatch(chatgpt.markdown, /Cursor/);
    assert.doesNotMatch(chatgpt.markdown, /--agent claude/);

    const claude = await renderHandoff({
      appId: 'hostpair',
      orgId: 'hostpair',
      workspaceId: 'hostpair-guides',
      delegatedBy: 'hostpair-page',
      delegatedByKind: 'human',
      policyTier: 'OPERATE',
      manifest: hostpairManifest,
      allowCommands: commandsForKind('client-connect', 'claude'),
      subject: { app: 'hostpair', kind: 'client-connect', id: 'client-claude' },
      subjectLabel: 'Claude client connection',
      userInstruction: 'Connect with Claude Code, or open the remote folder in VS Code.',
      contextSnapshot: { role: 'client', useCase: 'claude' }
    });
    assert.match(claude.markdown, /--open-code/);
    assert.match(claude.markdown, /--agent claude/);
    assert.doesNotMatch(claude.markdown, /--open-cursor/);
    assert.doesNotMatch(claude.markdown, /Cursor/);
    assert.doesNotMatch(claude.markdown, /--agent chatgpt/);

    const ssh = await renderHandoff({
      appId: 'hostpair',
      orgId: 'hostpair',
      workspaceId: 'hostpair-guides',
      delegatedBy: 'hostpair-page',
      delegatedByKind: 'human',
      policyTier: 'OPERATE',
      manifest: hostpairManifest,
      allowCommands: commandsForKind('client-connect', 'ssh'),
      subject: { app: 'hostpair', kind: 'client-connect', id: 'client-ssh' },
      subjectLabel: 'SSH client connection',
      userInstruction: 'Connect, or open the remote folder in Cursor.',
      contextSnapshot: { role: 'client', useCase: 'ssh' }
    });
    assert.match(ssh.markdown, /--open-cursor/);
    assert.doesNotMatch(ssh.markdown, /--open-code/);
    assert.doesNotMatch(ssh.markdown, /--agent chatgpt/);
    assert.doesNotMatch(ssh.markdown, /--agent claude/);
  });

  it('puts a delegate action on work records and leaves chooser pages alone', () => {
    for (const name of workPages) {
      const text = fs.readFileSync(path.join(root, 'site', name), 'utf8');
      assert.match(text, /Delegate .+ to an agent/);
      assert.match(text, /handoff\.js/);
      assert.doesNotMatch(text, /Ask an agent about this page/);
    }
    const share = fs.readFileSync(path.join(root, 'lib', 'share-ui', 'index.html'), 'utf8');
    assert.match(share, /Delegate this client config to an agent/);
    assert.doesNotMatch(share, /Ask an agent about this page/);
    for (const name of chooserPages) {
      const text = fs.readFileSync(path.join(root, 'site', name), 'utf8');
      assert.doesNotMatch(text, /data-handoff/);
      assert.doesNotMatch(text, /handoff\.js/);
    }
  });
});
