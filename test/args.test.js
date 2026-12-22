'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { parseArgs } = require('../lib/args');
const { normalizeAgent } = require('../lib/agents');

describe('parseArgs', () => {
  it('reads host install flags', () => {
    const args = parseArgs([
      'host',
      'install',
      '--agent',
      'chatgpt',
      '--config',
      'case.json',
      '--projects-dir',
      'D:/work',
      '--yes',
      '--dry-run'
    ]);
    assert.deepEqual(args._, ['host', 'install']);
    assert.equal(args.agent, 'chatgpt');
    assert.equal(args.config, 'case.json');
    assert.equal(args.projectsDir, 'D:/work');
    assert.equal(args.yes, true);
    assert.equal(args.dryRun, true);
  });

  it('reads equals-form flags', () => {
    const args = parseArgs(['connect', 'user@host', '--path=/remote/app', '--agent=claude']);
    assert.equal(args.remotePath, '/remote/app');
    assert.equal(args.agent, 'claude');
  });

  it('collects repeated --path values for share', () => {
    const args = parseArgs([
      'host',
      'share',
      '--path',
      '/srv/app',
      '--path=/srv/api',
      '--connect-host',
      'build-box',
      '--out',
      'hostpair-client.json',
      '--ui'
    ]);
    assert.deepEqual(args.remotePaths, ['/srv/app', '/srv/api']);
    assert.equal(args.remotePath, '/srv/api');
    assert.equal(args.connectHost, 'build-box');
    assert.equal(args.out, 'hostpair-client.json');
    assert.equal(args.ui, true);
  });

  it('rejects a missing flag value', () => {
    assert.throws(() => parseArgs(['host', 'install', '--agent']), /Missing value for --agent/);
  });

  it('reads remote editor flags', () => {
    assert.equal(parseArgs(['connect', 'user@host', '--open-cursor']).openCursor, true);
    assert.equal(parseArgs(['connect', 'user@host', '--open-code']).openCode, true);
  });

  it('reads host OS and SSH scope flags', () => {
    const args = parseArgs([
      'host',
      'install',
      '--ssh-interface',
      'tunnel',
      '--ssh-local-address',
      '10.0.0.11',
      '--ssh-remote-address',
      '10.0.0.13',
      '--ssh-remote-address',
      '10.0.0.30',
      '--allow-any-dev-ports'
    ]);
    assert.equal(args.sshInterface, 'tunnel');
    assert.equal(args.sshLocalAddress, '10.0.0.11');
    assert.deepEqual(args.sshRemoteAddresses, ['10.0.0.13', '10.0.0.30']);
    assert.equal(args.allowAnyDevPorts, true);
    assert.equal(parseArgs(['connect', 'user@host', '--host-os', 'windows']).hostOs, 'windows');
    assert.equal(parseArgs(['host', 'install', '--allow-any-ssh']).allowAnySsh, true);
  });
});

describe('normalizeAgent', () => {
  it('accepts aliases', () => {
    assert.equal(normalizeAgent('codex'), 'chatgpt');
    assert.equal(normalizeAgent('claude-code'), 'claude');
    assert.equal(normalizeAgent('chatgpt'), 'chatgpt');
    assert.equal(normalizeAgent('ssh'), 'ssh');
  });
});
