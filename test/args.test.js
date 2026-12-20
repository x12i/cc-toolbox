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

  it('rejects a missing flag value', () => {
    assert.throws(() => parseArgs(['host', 'install', '--agent']), /Missing value for --agent/);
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
