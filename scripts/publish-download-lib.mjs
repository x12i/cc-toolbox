import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const DOWNLOAD_PUBLIC_URL = 'https://download.x12i.com';
export const PRODUCT_PREFIX = 'hostpair';
export const LEGACY_PREFIX = 'cc-toolbox';

export const REQUIRED_PUBLISH_ENV = [
  'CLOUDFLARE_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_BUCKET',
  'R2_ENDPOINT',
  'DOWNLOAD_PUBLIC_URL'
];

const SECRET_MARKERS = [
  'R2_SECRET_ACCESS_KEY=',
  'R2_ACCESS_KEY_ID=',
  'CLOUDFLARE_API_TOKEN=',
  'CLOUDFLARE_ACCOUNT_ID=',
  'cloudflarestorage.com',
  'BEGIN PRIVATE KEY',
  'BEGIN RSA PRIVATE KEY'
];

const NPM_TOKEN = /npm_[A-Za-z0-9]{16,}/;

const GENERIC_SKIP = new Set([
  'host',
  'client',
  'server',
  'chatgpt',
  'claude',
  'codex',
  '<projects-dir>',
  '<user>',
  '<host>',
  '<remote-path>',
  '<remote-path-1>',
  '<remote-path-2>',
  '<remote-path-3>',
  '<remote-path-4>',
  '<remote-path-5>',
  '<remote-path-6>',
  '<case-file.json>',
  '<client-case.json>',
  'hostpair-client.json'
]);

export function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

export function parseEnv(text) {
  const env = {};
  for (const raw of String(text).split(/\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const body = line.startsWith('export ') ? line.slice(7).trim() : line;
    const eq = body.indexOf('=');
    if (eq <= 0) throw new Error('Invalid .env line.');
    const key = body.slice(0, eq).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) throw new Error('Invalid .env key.');
    let value = body.slice(eq + 1).trim();
    if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

export function resolvePublishEnv(fileText, processEnv = {}) {
  const env = parseEnv(fileText);
  for (const [key, value] of Object.entries(processEnv)) {
    if (typeof value === 'string' && value.length > 0 && /^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) env[key] = value;
  }
  return env;
}

export function assertPublishConfig(env, origin = DOWNLOAD_PUBLIC_URL) {
  const missing = REQUIRED_PUBLISH_ENV.filter((key) => typeof env[key] !== 'string' || env[key].length === 0);
  if (missing.length) throw new Error(`Missing publish env: ${missing.join(', ')}`);
  if (env.DOWNLOAD_PUBLIC_URL !== origin) throw new Error('DOWNLOAD_PUBLIC_URL does not match the installer origin.');
  if (env.R2_BUCKET !== 'x12i-download') throw new Error('R2_BUCKET must be x12i-download.');
  if (!env.R2_ENDPOINT.startsWith('https://') || !env.R2_ENDPOINT.includes(env.CLOUDFLARE_ACCOUNT_ID)) {
    throw new Error('R2_ENDPOINT must be the https endpoint for CLOUDFLARE_ACCOUNT_ID.');
  }
  return {
    accountId: env.CLOUDFLARE_ACCOUNT_ID,
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    bucket: env.R2_BUCKET,
    endpoint: env.R2_ENDPOINT,
    publicUrl: env.DOWNLOAD_PUBLIC_URL
  };
}

export function assertNoSecretText(text) {
  const body = String(text);
  for (const marker of SECRET_MARKERS) {
    if (body.includes(marker)) throw new Error('Refusing to publish a file that contains deploy credentials.');
  }
  if (NPM_TOKEN.test(body)) throw new Error('Refusing to publish a file that contains deploy credentials.');
}

export function assertInstallerOrigin(script, origin = DOWNLOAD_PUBLIC_URL) {
  if (!String(script).includes(origin)) throw new Error('Installer script does not use the public origin.');
  assertNoSecretText(script);
}

export function collectLocalCaseValues(localDir) {
  const values = new Set();
  function walk(dir) {
    let entries = [];
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of entries) {
      const full = join(dir, name);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        walk(full);
        continue;
      }
      if (!name.endsWith('.json')) continue;
      let parsed;
      try {
        parsed = JSON.parse(readFileSync(full, 'utf8'));
      } catch {
        continue;
      }
      for (const value of Object.values(parsed)) {
        if (typeof value !== 'string') continue;
        const trimmed = value.trim();
        if (trimmed.length < 2) continue;
        if (GENERIC_SKIP.has(trimmed)) continue;
        if (trimmed.startsWith('<') && trimmed.endsWith('>')) continue;
        values.add(trimmed);
      }
    }
  }
  walk(localDir);
  return [...values];
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsCaseValue(text, value) {
  if (/[\\/:@.]/.test(value) || value.length >= 8) return text.includes(value);
  const pattern = new RegExp(`(^|[^A-Za-z0-9_])${escapeRegExp(value)}([^A-Za-z0-9_]|$)`);
  return pattern.test(text);
}

export function assertNoLocalCaseText(text, caseValues) {
  const body = String(text);
  for (const value of caseValues) {
    if (containsCaseValue(body, value)) {
      throw new Error('Refusing to publish a file that contains a local case value.');
    }
  }
}

export function assertPublishablePack(files) {
  for (const file of files) {
    const normalized = String(file).replaceAll('\\', '/');
    if (/(?:^|\/)(?:\.env|\.npmrc|local\/)/.test(normalized) || /(?:\.pem|\.key)$/.test(normalized)) {
      throw new Error(`Refusing to publish ${file}`);
    }
  }
}

export function buildManifest({ version, tarball, digest }) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Invalid HostPair version.');
  return {
    version,
    tarball,
    sha256: digest
  };
}

export async function assertPublicRelease(origin, version, fetchImpl = fetch) {
  const latest = await fetchImpl(`${origin}/${PRODUCT_PREFIX}/latest.json`, { signal: AbortSignal.timeout(30_000) });
  if (!latest.ok) throw new Error(`Public latest.json is not readable (${latest.status}).`);
  const body = await latest.json();
  if (body.version !== version) throw new Error('Public latest.json version does not match the package.');
  for (const page of ['index.html', 'host.html', 'client.html', 'ssh.html', 'host-ssh.html', 'client-ssh.html', 'host-chatgpt.html', 'host-claude.html', 'client-chatgpt.html', 'client-claude.html', 'chatgpt.html', 'claude.html', 'another-agent.html', 'extend.html', 'handoff.js', 'install.ps1']) {
    const res = await fetchImpl(`${origin}/${PRODUCT_PREFIX}/${page}`, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`Public ${page} is not readable (${res.status}).`);
  }
  const legacyInstaller = await fetchImpl(`${origin}/${LEGACY_PREFIX}/install.ps1`, { signal: AbortSignal.timeout(30_000) });
  if (!legacyInstaller.ok) throw new Error(`Legacy install.ps1 is not readable (${legacyInstaller.status}).`);
}
