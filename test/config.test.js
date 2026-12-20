'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { loadConfig, mergeSettings, resolveConnectTarget } = require('../lib/config');

describe('loadConfig', () => {
  it('loads allowed keys and normalizes agent aliases', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cctoolbox-config-'));
    const file = path.join(dir, 'case.json');
    fs.writeFileSync(file, JSON.stringify({
      role: 'host',
      agent: 'codex',
      projectsDir: '/srv/work',
      sshUser: 'dev',
      connectHost: 'build-box'
    }));
    const config = loadConfig(file);
    assert.equal(config.agent, 'chatgpt');
    assert.equal(config.projectsDir, '/srv/work');
    assert.equal(config.sshUser, 'dev');
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('rejects unknown keys', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cctoolbox-config-'));
    const file = path.join(dir, 'case.json');
    fs.writeFileSync(file, JSON.stringify({ hostname: 'nope' }));
    assert.throws(() => loadConfig(file), /Unknown config keys/);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});

describe('mergeSettings', () => {
  it('lets flags override the config file', () => {
    const merged = mergeSettings(
      { agent: 'claude', projectsDir: '/from-file' },
      { agent: 'chatgpt', projectsDir: '/from-flag' }
    );
    assert.equal(merged.agent, 'chatgpt');
    assert.equal(merged.projectsDir, '/from-flag');
  });

  it('normalizes gpt to the chatgpt use case', () => {
    const merged = mergeSettings({}, { agent: 'gpt' });
    assert.equal(merged.agent, 'chatgpt');
  });
});

describe('resolveConnectTarget', () => {
  it('builds user@host from config when the command has no target', () => {
    assert.equal(resolveConnectTarget(null, { sshUser: 'dev', connectHost: 'build-box' }), 'dev@build-box');
    assert.equal(resolveConnectTarget('other@box', { sshUser: 'dev', connectHost: 'build-box' }), 'other@box');
  });
});
