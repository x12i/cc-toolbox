'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { getSteps } = require('../lib/steps');
const { getChecks } = require('../lib/validate');

describe('getSteps', () => {
  it('sets up a generic SSH host without an agent package', () => {
    const steps = getSteps('host', 'windows', {});
    const text = steps.map((step) => `${step.name}\n${step.cmd}`).join('\n');
    assert.match(text, /OpenSSH Server/);
    assert.match(text, /RemoteSigned/);
    assert.match(text, /Kept existing SSH firewall rule/);
    assert.match(text, /Pass --ssh-interface, --ssh-local-address, and --ssh-remote-address, or pass --allow-any-ssh/);
    assert.doesNotMatch(text, /@openai\/codex/);
    assert.doesNotMatch(text, /@anthropic-ai\/claude-code/);
    assert.doesNotMatch(text, /Create projects directory/);
  });

  it('installs Codex for chatgpt and skips a projects dir when none is given', () => {
    const steps = getSteps('host', 'windows', { agent: 'chatgpt' });
    const text = steps.map((step) => `${step.name}\n${step.cmd}`).join('\n');
    assert.match(text, /@openai\/codex/);
    assert.match(text, /OpenAI\\Codex\\bin/);
    assert.doesNotMatch(text, /Create projects directory/);
    assert.doesNotMatch(text, /C:\\\\projects/);
  });

  it('creates the configured projects directory', () => {
    const steps = getSteps('host', 'ubuntu', { agent: 'claude', projectsDir: '/srv/work' });
    const text = steps.map((step) => step.cmd).join('\n');
    assert.match(text, /@anthropic-ai\/claude-code/);
    assert.match(text, /mkdir -p '\/srv\/work'/);
  });

  it('installs a custom agent npm package', () => {
    const steps = getSteps('host', 'ubuntu', {
      agent: {
        id: 'gemini',
        label: 'Gemini CLI',
        command: 'gemini',
        npmPackage: '@example/gemini-cli'
      }
    });
    const text = steps.map((step) => `${step.name}\n${step.cmd}`).join('\n');
    assert.match(text, /@example\/gemini-cli/);
  });

  it('does not auto-install a custom agent that has only a command', () => {
    const steps = getSteps('host', 'ubuntu', {
      agent: {
        id: 'aider',
        label: 'Aider',
        command: 'aider'
      }
    });
    const text = steps.map((step) => `${step.name}\n${step.cmd}\n${step.note || ''}`).join('\n');
    assert.doesNotMatch(text, /npm install -g/);
    assert.match(text, /Install aider on this host/);
  });
});

describe('getChecks', () => {
  it('adds agent and projects checks only when provided', () => {
    const without = getChecks({ platform: 'windows', role: 'host' });
    assert.equal(without.some((check) => /Codex|Claude|Projects/.test(check.name)), false);

    const withAgent = getChecks({
      platform: 'windows',
      role: 'host',
      agent: 'chatgpt',
      projectsDir: 'D:\\work'
    });
    assert.equal(withAgent.some((check) => check.name.includes('ChatGPT')), true);
    assert.equal(withAgent.some((check) => check.name === 'ChatGPT (Codex CLI) signed in'), true);
    assert.equal(withAgent.some((check) => check.name === 'Projects directory exists'), true);
    assert.match(withAgent.find((check) => check.name === 'Projects directory exists').cmd, /D:\\work/);
  });

  it('checks a custom agent command', () => {
    const checks = getChecks({
      platform: 'ubuntu',
      role: 'host',
      agent: { id: 'gemini', command: 'gemini', label: 'Gemini CLI' }
    });
    assert.equal(checks.some((check) => check.name === 'Gemini CLI installed'), true);
  });
});
