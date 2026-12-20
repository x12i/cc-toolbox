'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('child_process');
const path = require('path');

const bin = path.join(__dirname, '..', 'bin', 'toolbox.js');

function runCli(args) {
  return spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8' });
}

describe('cli', () => {
  it('prints help with host commands and no machine defaults', () => {
    const res = runCli(['--help']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /cctoolbox host install --agent chatgpt\|claude/);
    assert.doesNotMatch(res.stdout, /C:\\\\projects/);
    assert.doesNotMatch(res.stdout, /~\/projects/);
  });

  it('prints only the version for --version', () => {
    const res = runCli(['--version']);
    assert.equal(res.status, 0);
    assert.equal(res.stdout.trim(), require('../package.json').version);
  });

  it('requires --agent for host install', () => {
    const res = runCli(['host', 'install', '--dry-run', '--yes']);
    assert.notEqual(res.status, 0);
    assert.match(`${res.stdout}\n${res.stderr}`, /requires --agent/);
  });

  it('prints host dry-run steps for chatgpt', () => {
    const res = runCli(['host', 'install', '--agent', 'chatgpt', '--dry-run', '--yes']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /@openai\/codex/);
    assert.match(res.stdout, /Skipping projects directory creation/);
  });
});
