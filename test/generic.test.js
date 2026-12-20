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
    for (const name of ['host.html', 'host-chatgpt.html', 'host-claude.html']) {
      const text = fs.readFileSync(path.join(root, 'site', name), 'utf8');
      assert.doesNotMatch(text, /cctoolbox client install/);
      assert.doesNotMatch(text, /cctoolbox connect/);
    }
  });

  it('keeps client guides free of host setup commands', () => {
    for (const name of ['client.html', 'client-chatgpt.html', 'client-claude.html']) {
      const text = fs.readFileSync(path.join(root, 'site', name), 'utf8');
      assert.doesNotMatch(text, /cctoolbox host install/);
      assert.doesNotMatch(text, /codex login/);
    }
  });
});
