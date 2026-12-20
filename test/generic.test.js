'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const publishedRoots = ['bin', 'lib', 'site', 'scripts', 'README.md'];
const forbidden = [
  /C:\\\\projects/i,
  /C:\\projects/i,
  /~\/projects/,
  /\$HOME\/projects/
];

function walk(target, files = []) {
  const full = path.join(root, target);
  const stat = fs.statSync(full);
  if (stat.isFile()) {
    files.push(full);
    return files;
  }
  for (const name of fs.readdirSync(full)) {
    walk(path.join(target, name), files);
  }
  return files;
}

describe('generic published files', () => {
  it('does not hardcode machine project defaults', () => {
    const files = publishedRoots.flatMap((item) => walk(item));
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      for (const pattern of forbidden) {
        assert.equal(pattern.test(text), false, `${path.relative(root, file)} matched ${pattern}`);
      }
    }
  });

  it('keeps host guides free of client setup commands', () => {
    for (const name of ['host.html', 'host-ssh.html', 'host-chatgpt.html', 'host-claude.html']) {
      const text = fs.readFileSync(path.join(root, 'site', name), 'utf8');
      assert.doesNotMatch(text, /hostpair client install/);
      assert.doesNotMatch(text, /hostpair connect/);
    }
  });

  it('does not tell installers that a named agent is required', () => {
    for (const name of ['install.sh', 'install.ps1']) {
      const text = fs.readFileSync(path.join(root, 'scripts', name), 'utf8');
      assert.doesNotMatch(text, /--agent chatgpt\|claude --projects-dir/);
      assert.match(text, /\[--agent ssh\|chatgpt\|claude\]/);
    }
  });

  it('keeps client guides free of host setup commands', () => {
    for (const name of ['client.html', 'client-ssh.html', 'client-chatgpt.html', 'client-claude.html']) {
      const text = fs.readFileSync(path.join(root, 'site', name), 'utf8');
      assert.doesNotMatch(text, /hostpair host install/);
      assert.doesNotMatch(text, /codex login/);
    }
  });

  it('keeps ChatGPT and Claude client guides on Codex, Claude Code, or VS Code', () => {
    const chatgpt = fs.readFileSync(path.join(root, 'site', 'client-chatgpt.html'), 'utf8');
    const claude = fs.readFileSync(path.join(root, 'site', 'client-claude.html'), 'utf8');
    const ssh = fs.readFileSync(path.join(root, 'site', 'client-ssh.html'), 'utf8');
    assert.match(chatgpt, /codex/);
    assert.match(chatgpt, /--open-code/);
    assert.match(chatgpt, /VS Code/);
    assert.doesNotMatch(chatgpt, /Cursor/);
    assert.doesNotMatch(chatgpt, /--open-cursor/);
    assert.match(claude, /claude/);
    assert.match(claude, /--open-code/);
    assert.match(claude, /VS Code/);
    assert.doesNotMatch(claude, /Cursor/);
    assert.doesNotMatch(claude, /--open-cursor/);
    assert.match(ssh, /--open-cursor/);
    assert.match(ssh, /Cursor/);
  });
});
