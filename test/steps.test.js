'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { getSteps } = require('../lib/steps');
const { getChecks } = require('../lib/validate');

describe('getSteps', () => {
  it('requires an agent for host steps', () => {
    assert.throws(() => getSteps('host', 'windows', {}), /requires --agent/);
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
    assert.equal(withAgent.some((check) => check.name === 'Projects directory exists'), true);
    assert.match(withAgent.find((check) => check.name === 'Projects directory exists').cmd, /D:\\work/);
  });
});
