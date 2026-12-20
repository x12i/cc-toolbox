'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { hostpairManifest, commandsForRole } = require('../lib/handoff-manifest');

describe('page handoff', () => {
  it('keeps host markdown on host commands', async () => {
    const { renderHandoff } = await import('@x12i/handoff-client');
    const file = await renderHandoff({
      appId: 'hostpair',
      orgId: 'hostpair',
      workspaceId: 'hostpair-guides',
      delegatedBy: 'hostpair-page',
      delegatedByKind: 'human',
      policyTier: 'OPERATE',
      manifest: hostpairManifest,
      allowCommands: commandsForRole('host'),
      subject: { app: 'hostpair', kind: 'guide', id: 'host-ssh' },
      subjectLabel: 'SSH host guide',
      userInstruction: 'Share the remote project paths on this host.',
      contextSnapshot: { role: 'host', page: 'host-ssh' }
    });
    assert.match(file.markdown, /hostpair host share --path <remote-path>/);
    assert.doesNotMatch(file.markdown, /hostpair client install/);
    assert.doesNotMatch(file.markdown, /hostpair connect/);
  });

  it('keeps client markdown on client commands', async () => {
    const { renderHandoff } = await import('@x12i/handoff-client');
    const file = await renderHandoff({
      appId: 'hostpair',
      orgId: 'hostpair',
      workspaceId: 'hostpair-guides',
      delegatedBy: 'hostpair-page',
      delegatedByKind: 'human',
      policyTier: 'OPERATE',
      manifest: hostpairManifest,
      allowCommands: commandsForRole('client'),
      subject: { app: 'hostpair', kind: 'guide', id: 'client-ssh' },
      subjectLabel: 'SSH client guide',
      userInstruction: 'Connect with the client file from the host.',
      contextSnapshot: { role: 'client', page: 'client-ssh' }
    });
    assert.match(file.markdown, /hostpair connect --config hostpair-client.json/);
    assert.doesNotMatch(file.markdown, /hostpair host install/);
    assert.doesNotMatch(file.markdown, /hostpair host share/);
  });
});
