'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildClientConfig, startShareUi, shareDefaults } = require('../lib/share');
const { remoteShellCommand } = require('../lib/connect');
const { chooseRemotePath } = require('../lib/cli');

const bin = path.join(__dirname, '..', 'bin', 'hostpair.js');

function runCli(args) {
  return spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8' });
}

describe('host share', () => {
  it('writes a client file with one remote project path', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-share-'));
    const out = path.join(dir, 'hostpair-client.json');
    const res = runCli(['host', 'share', '--path', '/srv/app', '--connect-host', 'build-box', '--out', out]);
    assert.equal(res.status, 0);
    const config = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.equal(config.role, 'client');
    assert.equal(config.connectHost, 'build-box');
    assert.equal(config.remotePath, '/srv/app');
    assert.equal(config.agent, 'ssh');
    assert.ok(config.sshUser);
    assert.ok(config.hostOs === 'windows' || config.hostOs === 'ubuntu');
    assert.equal(config.remotePaths, undefined);
    assert.match(res.stdout, /Remote project path: \/srv\/app/);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('writes six remote project paths', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-share-'));
    const out = path.join(dir, 'hostpair-client.json');
    const paths = ['/srv/a', '/srv/b', '/srv/c', '/srv/d', '/srv/e', '/srv/f'];
    const args = ['host', 'share', '--connect-host', 'build-box', '--out', out];
    for (const item of paths) args.push('--path', item);
    const res = runCli(args);
    assert.equal(res.status, 0);
    const config = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.deepEqual(config.remotePaths, paths);
    assert.equal(config.remotePath, '/srv/a');
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('falls back to --projects-dir when --path is omitted', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-share-'));
    const out = path.join(dir, 'hostpair-client.json');
    const res = runCli(['host', 'share', '--projects-dir', '/srv/work', '--connect-host', 'build-box', '--out', out]);
    assert.equal(res.status, 0);
    const config = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.equal(config.remotePath, '/srv/work');
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('requires a remote project path', () => {
    const res = runCli(['host', 'share', '--connect-host', 'build-box']);
    assert.notEqual(res.status, 0);
    assert.match(`${res.stdout}\n${res.stderr}`, /remote project path/);
  });
});

describe('share UI', () => {
  it('serves the share page and writes the same client file', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostpair-share-ui-'));
    const out = path.join(dir, 'hostpair-client.json');
    const defaults = shareDefaults({ agent: 'ssh', projectsDir: '/srv/work' }, { connectHost: 'build-box', out });
    const ui = await startShareUi({ defaults, settings: { agent: 'ssh', projectsDir: '/srv/work' }, outFile: out });
    try {
      const page = await fetch(ui.url);
      assert.equal(page.status, 200);
      const html = await page.text();
      assert.match(html, /Share the remote project paths/);
      const written = await fetch(`${ui.url}api/share`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          sshUser: defaults.sshUser,
          connectHost: 'build-box',
          agent: 'ssh',
          remotePaths: ['/srv/app', '/srv/api']
        })
      });
      assert.equal(written.status, 200);
      const config = JSON.parse(fs.readFileSync(out, 'utf8'));
      assert.deepEqual(config.remotePaths, ['/srv/app', '/srv/api']);
    } finally {
      ui.server.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('connect path choice', () => {
  it('builds a remote shell command for ubuntu and windows', () => {
    assert.match(remoteShellCommand('/srv/app', 'ubuntu'), /cd -- '\/srv\/app'/);
    assert.match(remoteShellCommand('D:\\work\\app', 'windows'), /Set-Location -LiteralPath 'D:\\work\\app'/);
    assert.match(remoteShellCommand('D:\\work\\app', 'windows'), /ExecutionPolicy Bypass/);
    assert.equal(remoteShellCommand('/srv/app', null), null);
  });

  it('asks for --path when a client file lists several remote project paths', async () => {
    const chosen = await chooseRemotePath({
      remotePath: '/srv/a',
      remotePaths: ['/srv/a', '/srv/b']
    }, {});
    assert.equal(chosen.error, true);
  });

  it('keeps the manual connect --path fallback', () => {
    const config = buildClientConfig({
      sshUser: 'dev',
      connectHost: 'build-box',
      agent: 'ssh',
      remotePaths: ['/srv/app'],
      hostOs: 'ubuntu'
    });
    assert.equal(config.remotePath, '/srv/app');
    const res = runCli(['connect', '--config', path.join(__dirname, 'missing-client.json')]);
    assert.notEqual(res.status, 0);
  });
});
