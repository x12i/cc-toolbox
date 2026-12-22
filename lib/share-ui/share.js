const pathList = document.getElementById('path-list');
const statusEl = document.getElementById('share-status');
const resultEl = document.getElementById('share-result');

function currentPaths() {
  return [...pathList.querySelectorAll('input')].map((input) => input.value.trim()).filter(Boolean);
}

function addPathRow(value = '') {
  const row = document.createElement('div');
  row.className = 'path-row';
  const input = document.createElement('input');
  input.type = 'text';
  input.value = value;
  input.placeholder = '<remote-path>';
  input.setAttribute('aria-label', 'Remote project path');
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'btn btn-ghost';
  remove.textContent = 'Remove';
  remove.addEventListener('click', () => {
    row.remove();
    if (!pathList.children.length) addPathRow();
  });
  row.append(input, remove);
  pathList.append(row);
}

function bindCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const block = button.parentElement.querySelector('pre');
      if (!block) return;
      try {
        await navigator.clipboard.writeText(block.innerText);
        button.textContent = 'Copied';
        setTimeout(() => { button.textContent = 'Copy'; }, 1200);
      } catch (err) {
        button.textContent = 'Select';
      }
    });
  });
}

async function loadDefaults() {
  const res = await fetch('/api/defaults');
  if (!res.ok) throw new Error('Could not load host defaults.');
  const defaults = await res.json();
  document.getElementById('ssh-user').value = defaults.sshUser || '';
  document.getElementById('connect-host').value = defaults.connectHost || '';
  const agent = typeof defaults.agent === 'string' ? defaults.agent : 'ssh';
  document.getElementById('agent').value = ['ssh', 'chatgpt', 'claude'].includes(agent) ? agent : 'ssh';
  const list = document.getElementById('connect-hosts');
  const addresses = defaults.addresses || [];
  const hosts = [defaults.connectHost, ...(defaults.connectHostCandidates || []), ...addresses.map((item) => item.address)].filter(Boolean);
  [...new Set(hosts)].forEach((host) => {
    const option = document.createElement('option');
    option.value = host;
    list.append(option);
  });
  document.getElementById('address-note').textContent = defaults.connectHost
    ? `Connect host: ${defaults.connectHost}`
    : (defaults.connectHostError || 'Pass the address clients should use. HostPair does not default to the machine hostname.');
  const paths = defaults.remotePaths && defaults.remotePaths.length ? defaults.remotePaths : [''];
  paths.forEach((item) => addPathRow(item));
  window.HOSTPAIR_SHARE_STATE = defaults;
}

document.getElementById('add-path').addEventListener('click', () => addPathRow());
document.getElementById('write-share').addEventListener('click', async () => {
  statusEl.textContent = '';
  const payload = {
    sshUser: document.getElementById('ssh-user').value.trim(),
    connectHost: document.getElementById('connect-host').value.trim(),
    agent: document.getElementById('agent').value,
    remotePaths: currentPaths()
  };
  try {
    const res = await fetch('/api/share', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const text = await res.text();
    if (!res.ok) throw new Error(text || 'Could not write the client file.');
    const body = JSON.parse(text);
    document.getElementById('client-json').textContent = JSON.stringify(body.config, null, 2);
    document.getElementById('client-guide').textContent = body.clientGuide;
    document.getElementById('client-command').textContent = body.connectCommand;
    resultEl.hidden = false;
    statusEl.textContent = `Wrote ${body.filePath}`;
    window.HOSTPAIR_SHARE_STATE = {
      ...(window.HOSTPAIR_SHARE_STATE || {}),
      ...payload,
      clientFile: body.filePath,
      clientGuide: body.clientGuide,
      clientConfig: body.config
    };
  } catch (err) {
    statusEl.textContent = err.message || String(err);
  }
});

bindCopyButtons();
loadDefaults().catch((err) => {
  statusEl.textContent = err.message || String(err);
  addPathRow();
});
