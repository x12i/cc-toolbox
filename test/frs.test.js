'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { inferHostOs, remoteShellCommand, cdHint } = require('../lib/connect');
const { resolveConnectHost, isLocalTargetHost } = require('../lib/connect-host');
const { parseSshdConfig, passwordAuthOff, acceptedSshAddresses, evaluateSshScope, sshFirewallInstallCommand, devPortsInstallCommand } = require('../lib/ssh-scope');
const { parseClaudeSignedIn } = require('../lib/validate');
const { spawnSync } = require('node:child_process');
const { defaultPowershellScriptsProbeCommand, effectiveUserPolicy, installPolicyCommand } = require('../lib/policy');
const { buildClientConfig } = require('../lib/share');
const { mergeSettings } = require('../lib/config');

describe('FR-HP-001 PowerShell policy', () => {
  it('sets CurrentUser RemoteSigned only when Group Policy is unlocked', () => {
    const cmd = installPolicyCommand();
    assert.match(cmd, /MachinePolicy/);
    assert.match(cmd, /Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned/);
    assert.match(cmd, /locked by Group Policy/);
    assert.match(cmd, /PSExecutionPolicyPreference/);
    assert.match(cmd, /-ExecutionPolicy/);
  });

  it('probes default PowerShell without inheriting a Bypass parent', { skip: process.platform !== 'win32' }, () => {
    const policy = effectiveUserPolicy() || 'Restricted';
    const res = spawnSync(
      'powershell.exe',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', defaultPowershellScriptsProbeCommand()],
      { encoding: 'utf8', windowsHide: true }
    );
    const blocked = policy === 'Restricted' || policy === 'AllSigned';
    assert.equal(res.status === 0, !blocked);
  });
});

describe('FR-HP-002 SSH scope', () => {
  it('parses a scoped sshd Match and reports password auth off', () => {
    const sshd = parseSshdConfig(`
ListenAddress 10.0.0.11
Match LocalAddress 10.0.0.11
    PasswordAuthentication no
    PubkeyAuthentication yes
`);
    assert.deepEqual(sshd.matchLocalAddresses, ['10.0.0.11']);
    assert.equal(passwordAuthOff(sshd), true);
    assert.deepEqual(acceptedSshAddresses({ sshd, firewall: { localAddress: ['Any'] } }), ['10.0.0.11']);
  });

  it('fails validate when SSH is open to Any unless asked', () => {
    const scope = {
      platform: 'windows',
      sshd: { readable: true, matchLocalAddresses: [], listenAddresses: [], passwordAuthentication: 'no' },
      firewall: {
        exists: true,
        enabled: true,
        interfaceAlias: ['Any'],
        localAddress: ['Any'],
        remoteAddress: ['Any']
      },
      acceptedAddresses: [],
      passwordAuthOff: true
    };
    assert.equal(evaluateSshScope(scope).ok, false);
    assert.equal(evaluateSshScope(scope, { allowAnySsh: true }).ok, true);
  });

  it('keeps an existing SSH rule and refuses to create an Any rule by default', () => {
    const preserved = sshFirewallInstallCommand({});
    assert.match(preserved, /Kept existing SSH firewall rule/);
    assert.match(preserved, /--allow-any-ssh/);
    assert.match(preserved, /if \(\$existing\)/);

    const scoped = sshFirewallInstallCommand({
      sshInterface: 'tunnel',
      sshLocalAddress: '10.0.0.11',
      sshRemoteAddresses: ['10.0.0.13', '10.0.0.30']
    });
    assert.match(scoped, /InterfaceAlias 'tunnel'/);
    assert.match(scoped, /LocalAddress '10.0.0.11'/);
    assert.match(scoped, /RemoteAddress '10.0.0.13','10.0.0.30'/);

    const anyRule = sshFirewallInstallCommand({ allowAnySsh: true });
    assert.match(anyRule, /New-NetFirewallRule/);
  });

  it('leaves an existing development-port rule unchanged', () => {
    const cmd = devPortsInstallCommand({});
    assert.match(cmd, /Kept existing remote development firewall rule/);
    assert.doesNotMatch(cmd, /Enable-NetFirewallRule -Name 'Remote-Dev-Ports'/);
  });
});

describe('FR-HP-003 connect host', () => {
  it('prefers the unique SSH listener address and never defaults to hostname', () => {
    const resolved = resolveConnectHost({
      acceptedAddresses: ['10.0.0.11'],
      localIps: [{ address: '192.168.10.2' }, { address: '10.0.0.11' }]
    });
    assert.equal(resolved.connectHost, '10.0.0.11');
    const ambiguous = resolveConnectHost({
      acceptedAddresses: [],
      localIps: [{ address: '192.168.10.2' }, { address: '10.0.0.11' }]
    });
    assert.match(ambiguous.error, /--connect-host/);
    assert.equal(resolveConnectHost({ explicit: '10.0.0.11' }).connectHost, '10.0.0.11');
  });

  it('writes a client file with sshUser, connectHost, remotePath, agent, and hostOs', () => {
    const config = buildClientConfig({
      sshUser: 'dev',
      connectHost: '10.0.0.11',
      agent: 'chatgpt',
      remotePaths: ['/srv/app'],
      hostOs: 'windows'
    });
    assert.deepEqual(Object.keys(config).sort(), ['agent', 'connectHost', 'hostOs', 'remotePath', 'role', 'sshUser']);
  });
});

describe('FR-HP-004 connect path', () => {
  it('infers Windows and Ubuntu host OS from the remote path', () => {
    assert.equal(inferHostOs('C:\\Users\\dev\\projects'), 'windows');
    assert.equal(inferHostOs('/srv/app'), 'ubuntu');
    assert.equal(inferHostOs('relative-path'), null);
    assert.equal(inferHostOs('/srv/app', 'windows'), 'windows');
  });

  it('prints the exact cd command when host OS is unknown', () => {
    assert.equal(cdHint('C:\\Users\\dev\\projects'), 'Set-Location -LiteralPath C:\\Users\\dev\\projects');
    assert.equal(cdHint('/srv/app'), 'cd -- /srv/app');
  });

  it('lands Windows connect in a Bypass PowerShell session', () => {
    const cmd = remoteShellCommand('C:\\Users\\dev\\projects', 'windows', { command: 'codex' });
    assert.match(cmd, /powershell -NoProfile -ExecutionPolicy Bypass -NoExit/);
    assert.match(cmd, /Stay in C:\\Users\\dev\\projects and run codex/);
  });
});

describe('FR-HP-005 agent sign-in', () => {
  it('reads Claude loggedIn without needing the raw status text', () => {
    assert.equal(parseClaudeSignedIn('{"loggedIn":true,"authMethod":"claude.ai"}', true), true);
    assert.equal(parseClaudeSignedIn('{"loggedIn":false}', false), false);
  });
});

describe('FR-HP-006 host and client roles', () => {
  it('treats this machine hostname as a local connect target', () => {
    const os = require('node:os');
    assert.equal(isLocalTargetHost(os.hostname()), true);
    assert.equal(isLocalTargetHost('example.invalid'), false);
  });

  it('accepts --host-os on connect settings', () => {
    const merged = mergeSettings({}, { hostOs: 'windows' });
    assert.equal(merged.hostOs, 'windows');
  });
});
