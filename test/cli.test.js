'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('child_process');
const path = require('path');

const bin = path.join(__dirname, '..', 'bin', 'hostpair.js');

function runCli(args) {
  return spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8' });
}

describe('cli', () => {
  it('prints help with host commands, use cases, and no machine defaults', () => {
    const res = runCli(['--help']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /HostPair/);
    assert.match(res.stdout, /hostpair host install --agent chatgpt\|claude/);
    assert.match(res.stdout, /Purpose of connect/);
    assert.match(res.stdout, /hostpair agents/);
    assert.match(res.stdout, /Use ChatGPT on the host/);
    assert.match(res.stdout, /Use Claude Code on the host/);
    assert.doesNotMatch(res.stdout, /C:\\\\projects/);
    assert.doesNotMatch(res.stdout, /~\/projects/);
  });

  it('prints only the version for --version', () => {
    const res = runCli(['--version']);
    assert.equal(res.status, 0);
    assert.equal(res.stdout.trim(), require('../package.json').version);
  });

  it('lists ChatGPT and Claude use cases', () => {
    const res = runCli(['agents']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /chatgpt/);
    assert.match(res.stdout, /claude/);
    assert.match(res.stdout, /Purpose:/);
    assert.match(res.stdout, /--agent chatgpt/);
    assert.match(res.stdout, /--agent claude/);
  });

  it('requires --agent for host install', () => {
    const res = runCli(['host', 'install', '--dry-run', '--yes']);
    assert.notEqual(res.status, 0);
    assert.match(`${res.stdout}\n${res.stderr}`, /requires --agent/);
  });

  it('prints host dry-run steps and purpose for chatgpt', () => {
    const res = runCli(['host', 'install', '--agent', 'chatgpt', '--dry-run', '--yes']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /@openai\/codex/);
    assert.match(res.stdout, /ChatGPT coding host/);
    assert.match(res.stdout, /Skipping projects directory creation/);
  });

  it('prints connect purpose when the target is missing', () => {
    const res = runCli(['connect']);
    assert.notEqual(res.status, 0);
    assert.match(`${res.stdout}\n${res.stderr}`, /Purpose: connect to use the host coding agent/);
  });
});
