'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { loadConfig, mergeSettings, resolveConnectTarget } = require('../lib/config');

describe('loadConfig', () => {
  it('loads allowed keys and normalizes agent aliases', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-config-'));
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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-config-'));
    const file = path.join(dir, 'case.json');
    fs.writeFileSync(file, JSON.stringify({ hostname: 'nope' }));
    assert.throws(() => loadConfig(file), /Unknown config keys/);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('accepts ssh as the generic host agent', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-config-'));
    const file = path.join(dir, 'case.json');
    fs.writeFileSync(file, JSON.stringify({ role: 'host', agent: 'ssh' }));
    const config = loadConfig(file);
    assert.equal(config.agent, 'ssh');
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('loads remotePaths and hostOs', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-config-'));
    const file = path.join(dir, 'case.json');
    fs.writeFileSync(file, JSON.stringify({
      role: 'client',
      sshUser: 'dev',
      connectHost: 'build-box',
      remotePath: '/srv/app',
      remotePaths: ['/srv/app', '/srv/api'],
      hostOs: 'ubuntu'
    }));
    const config = loadConfig(file);
    assert.deepEqual(config.remotePaths, ['/srv/app', '/srv/api']);
    assert.equal(config.hostOs, 'ubuntu');
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('loads a custom agent object', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-config-'));
    const file = path.join(dir, 'case.json');
    fs.writeFileSync(file, JSON.stringify({
      role: 'host',
      agent: {
        id: 'gemini',
        label: 'Gemini CLI',
        command: 'gemini',
        npmPackage: '@example/gemini-cli'
      }
    }));
    const config = loadConfig(file);
    assert.equal(config.agent.id, 'gemini');
    assert.equal(config.agent.command, 'gemini');
    assert.equal(config.agent.npmPackage, '@example/gemini-cli');
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('rejects unknown string agent ids', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-config-'));
    const file = path.join(dir, 'case.json');
    fs.writeFileSync(file, JSON.stringify({ role: 'host', agent: 'gemini' }));
    assert.throws(() => loadConfig(file), /custom agent object/);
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

  it('accepts --agent ssh', () => {
    const merged = mergeSettings({}, { agent: 'ssh' });
    assert.equal(merged.agent, 'ssh');
  });

  it('rejects an unknown --agent value', () => {
    assert.throws(() => mergeSettings({}, { agent: 'gemini' }), /Name a custom agent in --config/);
  });
});

describe('resolveConnectTarget', () => {
  it('builds user@host from config when the command has no target', () => {
    assert.equal(resolveConnectTarget(null, { sshUser: 'dev', connectHost: 'build-box' }), 'dev@build-box');
    assert.equal(resolveConnectTarget('other@box', { sshUser: 'dev', connectHost: 'build-box' }), 'other@box');
  });
});
