'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { describeConnect } = require('../lib/usecases');
const { normalizeAgent, listAgents, listUseCases } = require('../lib/agents');

describe('use cases', () => {
  it('keeps ChatGPT and Claude as named connect purposes', () => {
    const ids = listAgents().map((agent) => agent.id);
    assert.deepEqual(ids, ['chatgpt', 'claude']);
    for (const agent of listAgents()) {
      assert.ok(agent.purpose);
      assert.ok(agent.hostPurpose);
      assert.ok(agent.connectPurpose);
      assert.ok(agent.afterConnect);
    }
  });

  it('lists ssh before the named agents', () => {
    const ids = listUseCases().map((agent) => agent.id);
    assert.deepEqual(ids, ['ssh', 'chatgpt', 'claude']);
  });

  it('accepts agent aliases', () => {
    assert.equal(normalizeAgent('gpt'), 'chatgpt');
    assert.equal(normalizeAgent('codex'), 'chatgpt');
    assert.equal(normalizeAgent('claude-code'), 'claude');
    assert.equal(normalizeAgent('ssh'), 'ssh');
    assert.equal(normalizeAgent('generic'), 'ssh');
  });

  it('describes why a client connects', () => {
    const chatgpt = describeConnect({ agent: 'chatgpt', remotePath: '<remote-path>' });
    assert.match(chatgpt.title, /host ChatGPT session/);
    assert.match(chatgpt.next, /codex/);

    const claude = describeConnect({ agent: 'claude', remotePath: '<remote-path>' });
    assert.match(claude.title, /host Claude Code session/);
    assert.match(claude.next, /claude/);

    const unnamed = describeConnect({});
    assert.match(unnamed.title, /SSH to the host|work on host projects/);
    assert.doesNotMatch(unnamed.detail, /chatgpt\|claude/);

    const custom = describeConnect({
      agent: { id: 'gemini', label: 'Gemini CLI', command: 'gemini' },
      remotePath: '<remote-path>'
    });
    assert.match(custom.next, /gemini/);

    const vscode = describeConnect({ agent: 'chatgpt', openCode: true, remotePath: '<remote-path>' });
    assert.match(vscode.title, /VS Code/);
    assert.match(vscode.next, /codex/);
    assert.doesNotMatch(vscode.title, /Cursor/);
  });
});
