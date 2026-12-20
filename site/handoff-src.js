import { createMemoryHandoffClient } from '@x12i/handoff-client';
import { createHandoffSession, browserHandoffPorts } from '@x12i/handoff-ui/core';
import { hostpairManifest, commandsForRole } from '../lib/handoff-manifest.js';

function pageCommands(button) {
  const commands = [...document.querySelectorAll('pre')]
    .map((block) => block.innerText.trim())
    .filter(Boolean);
  return {
    role: button.dataset.handoffRole || document.body.dataset.handoffPage || 'guide',
    useCase: button.dataset.handoffUsecase || '',
    page: button.dataset.handoffId || '',
    commands
  };
}

function shareContext() {
  const state = window.HOSTPAIR_SHARE_STATE || {};
  const paths = [...document.querySelectorAll('#path-list input')]
    .map((input) => input.value.trim())
    .filter(Boolean);
  return {
    role: 'host',
    sshUser: document.getElementById('ssh-user')?.value || state.sshUser || '',
    connectHost: document.getElementById('connect-host')?.value || state.connectHost || '',
    agent: document.getElementById('agent')?.value || state.agent || 'ssh',
    remotePaths: paths.length ? paths : (state.remotePaths || []),
    clientFile: state.clientFile || 'hostpair-client.json'
  };
}

function ensureDialog() {
  let backdrop = document.querySelector('[data-handoff-backdrop]');
  let dialog = document.querySelector('[data-handoff-dialog]');
  if (backdrop && dialog) return { backdrop, dialog };
  backdrop = document.createElement('div');
  backdrop.className = 'handoff-backdrop';
  backdrop.dataset.handoffBackdrop = 'true';
  backdrop.hidden = true;
  dialog = document.createElement('section');
  dialog.className = 'handoff-dialog';
  dialog.dataset.handoffDialog = 'true';
  dialog.hidden = true;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.innerHTML = `
    <p class="eyebrow">Ask an agent</p>
    <h2 data-handoff-title>This page</h2>
    <p class="note">Tell the agent what to do with the page you are looking at.</p>
    <textarea data-handoff-instruction rows="5" placeholder="Carry out the steps on this page."></textarea>
    <div class="handoff-actions">
      <button type="button" class="btn btn-accent" data-handoff-create>Create instructions</button>
      <button type="button" class="btn btn-ghost" data-handoff-copy hidden>Copy</button>
      <button type="button" class="btn btn-ghost" data-handoff-download hidden>Download</button>
      <button type="button" class="btn btn-ghost" data-handoff-close>Close</button>
    </div>
    <p class="note" data-handoff-status></p>
    <pre data-handoff-preview hidden></pre>
  `;
  document.body.append(backdrop, dialog);
  return { backdrop, dialog };
}

function createPageSession(role) {
  const client = createMemoryHandoffClient({
    manifest: hostpairManifest,
    delegatedBy: 'hostpair-page',
    delegatedByKind: 'human',
    orgId: 'hostpair',
    policyTier: 'OPERATE',
    allowCommands: commandsForRole(role)
  });
  return createHandoffSession({
    client,
    appId: 'hostpair',
    workspaceId: 'hostpair-guides',
    ports: browserHandoffPorts()
  });
}

function mount() {
  const buttons = document.querySelectorAll('[data-handoff]');
  if (!buttons.length) return;

  const role = buttons[0].dataset.handoffRole || 'guide';
  const session = createPageSession(role === 'share' ? 'share' : role);
  const { backdrop, dialog } = ensureDialog();
  const title = dialog.querySelector('[data-handoff-title]');
  const instruction = dialog.querySelector('[data-handoff-instruction]');
  const status = dialog.querySelector('[data-handoff-status]');
  const preview = dialog.querySelector('[data-handoff-preview]');
  const createBtn = dialog.querySelector('[data-handoff-create]');
  const copyBtn = dialog.querySelector('[data-handoff-copy]');
  const downloadBtn = dialog.querySelector('[data-handoff-download]');

  function close() {
    session.close();
    backdrop.hidden = true;
    dialog.hidden = true;
  }

  backdrop.addEventListener('click', close);
  dialog.querySelector('[data-handoff-close]').addEventListener('click', close);
  instruction.addEventListener('input', () => session.setInstruction(instruction.value));

  createBtn.addEventListener('click', async () => {
    status.textContent = '';
    try {
      session.setInstruction(instruction.value);
      const handoff = await session.createInstructions();
      preview.hidden = false;
      preview.textContent = handoff.compiledMarkdown;
      copyBtn.hidden = false;
      downloadBtn.hidden = false;
    } catch (err) {
      status.textContent = err.message || String(err);
    }
  });
  copyBtn.addEventListener('click', async () => {
    try {
      await session.exportResult('clipboard');
      status.textContent = 'Copied';
    } catch (err) {
      status.textContent = err.message || String(err);
    }
  });
  downloadBtn.addEventListener('click', async () => {
    try {
      const exported = await session.exportResult('markdown_file');
      status.textContent = `Downloaded ${exported.filename}`;
    } catch (err) {
      status.textContent = err.message || String(err);
    }
  });

  buttons.forEach((button) => {
    button.addEventListener('click', async () => {
      const kind = button.dataset.handoffKind || 'guide';
      await session.open({
        subject: {
          app: 'hostpair',
          kind: kind === 'share' ? 'share' : 'guide',
          id: button.dataset.handoffId || 'page'
        },
        label: button.dataset.handoffLabel || document.title,
        contextSnapshot: kind === 'share' ? shareContext() : pageCommands(button),
        resolveContext: kind === 'share' ? shareContext : () => pageCommands(button)
      });
      title.textContent = button.dataset.handoffLabel || document.title;
      instruction.value = '';
      preview.hidden = true;
      preview.textContent = '';
      copyBtn.hidden = true;
      downloadBtn.hidden = true;
      status.textContent = '';
      backdrop.hidden = false;
      dialog.hidden = false;
      instruction.focus();
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}

window.HostPairHandoff = { mount };
