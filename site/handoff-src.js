import { createMemoryHandoffClient } from '@x12i/handoff-client';
import { createHandoffSession, mergeHandoffContext, browserHandoffPorts } from '@x12i/handoff-ui/core';
import { hostpairManifest, commandsForKind } from '../lib/handoff-manifest.js';

const LABELS = {
  context: (label) => `In context of: ${label}`,
  question: (label) => `What do you want your agent to do with ${label}?`,
  create: 'Create Instructions',
  addToPlan: 'Add to Plan',
  copy: 'Copy to Clipboard',
  download: 'Download .md',
  planBadge: (count) => `Agent Plan (${count})`,
  newPlan: 'New plan',
  emptyPlan: 'Add a task from this screen. It stays here while you work.',
  close: 'Close'
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function pageSteps() {
  return [...document.querySelectorAll('main section')]
    .map((section) => {
      const heading = section.querySelector('h2')?.innerText.trim();
      if (!heading) return null;
      const commands = [...section.querySelectorAll('pre')]
        .map((block) => block.innerText.trim())
        .filter(Boolean);
      const notes = [...section.querySelectorAll('p, li')]
        .map((node) => node.innerText.trim())
        .filter(Boolean);
      return { heading, commands, notes };
    })
    .filter(Boolean);
}

function guideContext(button) {
  return {
    role: button.dataset.handoffRole || '',
    useCase: button.dataset.handoffUsecase || '',
    record: button.dataset.handoffLabel || document.title,
    purpose: document.querySelector('.purpose')?.innerText.trim() || '',
    steps: pageSteps()
  };
}

function shareContext() {
  const state = window.HOSTPAIR_SHARE_STATE || {};
  const paths = [...document.querySelectorAll('#path-list input')]
    .map((input) => input.value.trim())
    .filter(Boolean);
  let clientConfig = state.clientConfig || null;
  const jsonText = document.getElementById('client-json')?.textContent.trim();
  if (jsonText) {
    try {
      clientConfig = JSON.parse(jsonText);
    } catch {
      clientConfig = jsonText;
    }
  }
  return {
    role: 'host',
    sshUser: document.getElementById('ssh-user')?.value.trim() || state.sshUser || '',
    connectHost: document.getElementById('connect-host')?.value.trim() || state.connectHost || '',
    agent: document.getElementById('agent')?.value || state.agent || 'ssh',
    remotePaths: paths.length ? paths : (state.remotePaths || []),
    clientFile: state.clientFile || 'hostpair-client.json',
    clientGuide: document.getElementById('client-guide')?.textContent.trim() || state.clientGuide || '',
    connectCommand: document.getElementById('client-command')?.textContent.trim() || 'hostpair connect --config hostpair-client.json',
    clientConfig
  };
}

function relatedFor(button) {
  const kind = button.dataset.handoffRelatedKind;
  const id = button.dataset.handoffRelatedId;
  if (!kind || !id) return [];
  return [{
    role: button.dataset.handoffRelatedRole || 'related',
    app: 'hostpair',
    kind,
    id
  }];
}

function recordContext(button) {
  const kind = button.dataset.handoffKind || 'host-setup';
  if (kind === 'share') {
    const agent = document.getElementById('agent')?.value || 'ssh';
    const relatedId = agent === 'chatgpt' ? 'client-chatgpt' : agent === 'claude' ? 'client-claude' : 'client-ssh';
    return mergeHandoffContext(
      [{ scopeContext: { view: 'host-share' } }],
      {
        scopeContext: shareContext(),
        related: [{ role: 'client-guide', app: 'hostpair', kind: 'client-connect', id: relatedId }]
      }
    );
  }
  return mergeHandoffContext(
    [{ scopeContext: { view: button.dataset.handoffId || 'guide' }, related: relatedFor(button) }],
    { scopeContext: guideContext(button) }
  );
}

function createPageSession(kind, useCase) {
  const client = createMemoryHandoffClient({
    manifest: hostpairManifest,
    delegatedBy: 'hostpair-page',
    delegatedByKind: 'human',
    orgId: 'hostpair',
    policyTier: 'OPERATE',
    allowCommands: commandsForKind(kind, useCase)
  });
  return createHandoffSession({
    client,
    appId: 'hostpair',
    workspaceId: 'hostpair-guides',
    ports: browserHandoffPorts()
  });
}

function ensureUi() {
  let backdrop = document.querySelector('[data-handoff-backdrop]');
  let dialog = document.querySelector('[data-handoff-dialog]');
  let planBadge = document.querySelector('[data-handoff-plan-badge]');
  let planDrawer = document.querySelector('[data-handoff-plan]');
  if (backdrop && dialog && planBadge && planDrawer) {
    return { backdrop, dialog, planBadge, planDrawer };
  }

  backdrop = document.createElement('button');
  backdrop.type = 'button';
  backdrop.className = 'handoff-backdrop';
  backdrop.dataset.handoffBackdrop = 'true';
  backdrop.hidden = true;
  backdrop.setAttribute('aria-label', LABELS.close);

  dialog = document.createElement('section');
  dialog.className = 'handoff-dialog';
  dialog.dataset.handoffDialog = 'true';
  dialog.hidden = true;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');

  planBadge = document.createElement('button');
  planBadge.type = 'button';
  planBadge.className = 'handoff-plan-badge';
  planBadge.dataset.handoffPlanBadge = 'true';
  planBadge.hidden = true;

  planDrawer = document.createElement('aside');
  planDrawer.className = 'handoff-plan';
  planDrawer.dataset.handoffPlan = 'true';
  planDrawer.hidden = true;

  document.body.append(backdrop, dialog, planBadge, planDrawer);
  return { backdrop, dialog, planBadge, planDrawer };
}

function mount() {
  const buttons = [...document.querySelectorAll('[data-handoff]')];
  if (!buttons.length) return;

  const kind = buttons[0].dataset.handoffKind || 'host-setup';
  const session = createPageSession(kind, buttons[0].dataset.handoffUsecase || '');
  const ui = ensureUi();
  let planOpen = false;
  let activeButton = buttons[0];

  function closeDialog() {
    session.close();
  }

  function renderPlan(state) {
    const count = state.plan?.items.length ?? 0;
    ui.planBadge.hidden = count === 0 && !planOpen;
    ui.planBadge.textContent = LABELS.planBadge(count);
    ui.planDrawer.hidden = !planOpen;
    if (!planOpen) return;
    const items = state.plan?.items ?? [];
    ui.planDrawer.innerHTML = `
      <div class="handoff-plan-head">
        <h2>${escapeHtml(LABELS.planBadge(count))}</h2>
        <button type="button" class="btn btn-ghost" data-handoff-plan-close>${LABELS.close}</button>
      </div>
      ${items.length ? items.map((item, index) => `
        <article class="handoff-plan-item">
          <strong>${escapeHtml(item.subjectLabel)}</strong>
          <p>${escapeHtml(item.userInstruction)}</p>
          <div class="handoff-actions">
            <button type="button" class="btn btn-ghost" data-handoff-plan-up="${index}" ${index === 0 ? 'disabled' : ''}>Up</button>
            <button type="button" class="btn btn-ghost" data-handoff-plan-down="${index}" ${index === items.length - 1 ? 'disabled' : ''}>Down</button>
            <button type="button" class="btn btn-ghost" data-handoff-plan-remove="${escapeHtml(item.id)}">Remove</button>
          </div>
        </article>
      `).join('') : `<p class="note">${escapeHtml(LABELS.emptyPlan)}</p>`}
      <div class="handoff-actions">
        <button type="button" class="btn btn-accent" data-handoff-plan-copy ${count ? '' : 'disabled'}>${LABELS.copy}</button>
        <button type="button" class="btn btn-ghost" data-handoff-plan-download ${count ? '' : 'disabled'}>${LABELS.download}</button>
        <button type="button" class="btn btn-ghost" data-handoff-plan-new>${LABELS.newPlan}</button>
      </div>
    `;
  }

  function renderDialog(state) {
    const open = state.phase !== 'closed' && state.draft;
    ui.backdrop.hidden = !open;
    ui.dialog.hidden = !open;
    if (!open) {
      ui.dialog.dataset.phase = 'closed';
      return;
    }
    const editingField = ui.dialog.querySelector('[data-handoff-instruction]');
    if (!state.result && editingField && ui.dialog.dataset.phase === 'editing') {
      const createBtn = ui.dialog.querySelector('[data-handoff-create]');
      const planBtn = ui.dialog.querySelector('[data-handoff-plan-add]');
      const ready = Boolean(state.draft.instruction.trim()) && !state.busy;
      if (createBtn) createBtn.disabled = !ready;
      if (planBtn) planBtn.disabled = !ready;
      return;
    }
    const label = state.draft.label;
    const context = {
      subject: state.draft.subject,
      related: state.draft.related,
      ...state.draft.contextSnapshot
    };
    ui.dialog.dataset.phase = state.result ? 'result' : 'editing';
    if (state.result) {
      ui.dialog.innerHTML = `
        <p class="eyebrow">Delegate to agent</p>
        <p class="handoff-badge">${escapeHtml(LABELS.context(label))}</p>
        <h2>${escapeHtml(label)}</h2>
        <pre data-handoff-preview>${escapeHtml(state.result.compiledMarkdown)}</pre>
        <div class="handoff-actions">
          <button type="button" class="btn btn-accent" data-handoff-copy>${LABELS.copy}</button>
          <button type="button" class="btn btn-ghost" data-handoff-download>${LABELS.download}</button>
          <button type="button" class="btn btn-ghost" data-handoff-close>${LABELS.close}</button>
        </div>
        ${state.error ? `<p class="note" role="alert">${escapeHtml(state.error)}</p>` : ''}
        ${state.notice ? `<p class="note">${escapeHtml(state.notice)}</p>` : ''}
      `;
      return;
    }
    ui.dialog.innerHTML = `
      <p class="eyebrow">Delegate to agent</p>
      <p class="handoff-badge">${escapeHtml(LABELS.context(label))}</p>
      <details class="handoff-context">
        <summary>Context</summary>
        <pre>${escapeHtml(JSON.stringify(context, null, 2))}</pre>
      </details>
      <h2>${escapeHtml(LABELS.question(label))}</h2>
      <textarea data-handoff-instruction rows="5">${escapeHtml(state.draft.instruction)}</textarea>
      <div class="handoff-actions">
        <button type="button" class="btn btn-accent" data-handoff-create ${state.busy || !state.draft.instruction.trim() ? 'disabled' : ''}>${LABELS.create}</button>
        <button type="button" class="btn btn-ghost" data-handoff-plan-add ${state.busy || !state.draft.instruction.trim() ? 'disabled' : ''}>${LABELS.addToPlan}</button>
        <button type="button" class="btn btn-ghost" data-handoff-close>${LABELS.close}</button>
      </div>
      ${state.error ? `<p class="note" role="alert">${escapeHtml(state.error)}</p>` : ''}
    `;
    const instruction = ui.dialog.querySelector('[data-handoff-instruction]');
    instruction?.focus();
    if (instruction) instruction.selectionStart = instruction.value.length;
  }

  function render() {
    const state = session.getState();
    renderDialog(state);
    renderPlan(state);
  }

  session.subscribe(render);

  ui.backdrop.addEventListener('click', closeDialog);
  ui.planBadge.addEventListener('click', () => {
    planOpen = !planOpen;
    render();
  });

  ui.dialog.addEventListener('input', (event) => {
    if (event.target.matches('[data-handoff-instruction]')) {
      session.setInstruction(event.target.value);
      const createBtn = ui.dialog.querySelector('[data-handoff-create]');
      const planBtn = ui.dialog.querySelector('[data-handoff-plan-add]');
      const ready = Boolean(event.target.value.trim());
      if (createBtn) createBtn.disabled = !ready;
      if (planBtn) planBtn.disabled = !ready;
    }
  });

  ui.dialog.addEventListener('click', async (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    try {
      if (target.matches('[data-handoff-close]')) closeDialog();
      if (target.matches('[data-handoff-create]')) await session.createInstructions();
      if (target.matches('[data-handoff-plan-add]')) {
        await session.addToPlan();
        planOpen = true;
      }
      if (target.matches('[data-handoff-copy]')) await session.exportResult('clipboard');
      if (target.matches('[data-handoff-download]')) await session.exportResult('markdown_file');
    } catch {
      render();
    }
  });

  ui.planDrawer.addEventListener('click', async (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    try {
      if (target.matches('[data-handoff-plan-close]')) planOpen = false;
      if (target.dataset.handoffPlanRemove) await session.removeItem(target.dataset.handoffPlanRemove);
      if (target.dataset.handoffPlanUp) {
        const item = session.getState().plan.items[Number(target.dataset.handoffPlanUp)];
        if (item) await session.moveItem(item.id, -1);
      }
      if (target.dataset.handoffPlanDown) {
        const item = session.getState().plan.items[Number(target.dataset.handoffPlanDown)];
        if (item) await session.moveItem(item.id, 1);
      }
      if (target.matches('[data-handoff-plan-copy]')) await session.exportPlan('clipboard');
      if (target.matches('[data-handoff-plan-download]')) await session.exportPlan('markdown_file');
      if (target.matches('[data-handoff-plan-new]')) await session.startNewPlan();
    } catch {
      // Session state already holds the error.
    }
    render();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (planOpen) {
        planOpen = false;
        render();
        return;
      }
      if (session.getState().phase !== 'closed') closeDialog();
    }
  });

  buttons.forEach((button) => {
    button.addEventListener('click', async () => {
      activeButton = button;
      const merged = recordContext(button);
      await session.open({
        subject: {
          app: 'hostpair',
          kind: button.dataset.handoffKind || 'host-setup',
          id: button.dataset.handoffId || 'record'
        },
        label: button.dataset.handoffLabel || document.title,
        related: merged.related,
        contextSnapshot: merged.contextSnapshot,
        resolveContext: () => recordContext(activeButton).contextSnapshot
      });
    });
  });

  session.reloadPlan().catch(() => {});
  render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}

window.HostPairHandoff = { mount };
