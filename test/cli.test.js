'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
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
    assert.match(res.stdout, /hostpair host install \[--agent ssh\|chatgpt\|claude\]/);
    assert.match(res.stdout, /hostpair host share/);
    assert.match(res.stdout, /Purpose of connect/);
    assert.match(res.stdout, /hostpair agents/);
    assert.match(res.stdout, /Work on projects that stay on the host over SSH or Cursor/);
    assert.match(res.stdout, /--open-code/);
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

  it('lists SSH, ChatGPT, and Claude use cases', () => {
    const res = runCli(['agents']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /ssh/);
    assert.match(res.stdout, /chatgpt/);
    assert.match(res.stdout, /claude/);
    assert.match(res.stdout, /Purpose:/);
    assert.match(res.stdout, /hostpair host install --projects-dir/);
    assert.match(res.stdout, /--agent chatgpt/);
    assert.match(res.stdout, /--agent claude/);
  });

  it('sets up a generic SSH host without --agent', () => {
    const res = runCli(['host', 'install', '--dry-run', '--yes']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /SSH host/);
    assert.doesNotMatch(res.stdout, /@openai\/codex/);
    assert.doesNotMatch(res.stdout, /@anthropic-ai\/claude-code/);
    assert.match(res.stdout, /Skipping projects directory creation/);
  });

  it('prints host dry-run steps and purpose for chatgpt', () => {
    const res = runCli(['host', 'install', '--agent', 'chatgpt', '--dry-run', '--yes']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /@openai\/codex/);
    assert.match(res.stdout, /ChatGPT coding host/);
    assert.match(res.stdout, /Skipping projects directory creation/);
  });

  it('installs a custom case-file agent when npmPackage is set', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-cli-'));
    const file = path.join(dir, 'case.json');
    fs.writeFileSync(file, JSON.stringify({
      role: 'host',
      agent: {
        id: 'gemini',
        label: 'Gemini CLI',
        command: 'gemini',
        npmPackage: '@example/gemini-cli',
        loginHint: 'gemini'
      }
    }));
    const res = runCli(['host', 'install', '--config', file, '--dry-run', '--yes']);
    fs.rmSync(dir, { recursive: true, force: true });
    assert.equal(res.status, 0);
    assert.match(res.stdout, /@example\/gemini-cli/);
    assert.match(res.stdout, /Gemini CLI host/);
  });

  it('prints connect purpose when the target is missing', () => {
    const res = runCli(['connect']);
    assert.notEqual(res.status, 0);
    assert.match(`${res.stdout}\n${res.stderr}`, /Purpose: connect to work on projects that stay on the host/);
  });

  it('rejects opening Cursor and VS Code together', () => {
    const res = runCli(['connect', 'user@host', '--open-cursor', '--open-code']);
    assert.notEqual(res.status, 0);
    assert.match(`${res.stdout}\n${res.stderr}`, /either --open-cursor or --open-code/);
  });

  it('lists VS Code as a remote editor', () => {
    const res = runCli(['agents']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /--open-cursor/);
    assert.match(res.stdout, /--open-code/);
  });
});
