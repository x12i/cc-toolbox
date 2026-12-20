import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import {
  DOWNLOAD_PUBLIC_URL,
  PRODUCT_PREFIX,
  LEGACY_PREFIX,
  assertInstallerOrigin,
  assertNoLocalCaseText,
  assertNoSecretText,
  assertPublicRelease,
  assertPublishConfig,
  assertPublishablePack,
  buildManifest,
  collectLocalCaseValues,
  resolvePublishEnv,
  sha256
} from './publish-download-lib.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

function packPackage() {
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error('Run this command with npm run publish:download.');
  const directory = mkdtempSync(join(tmpdir(), 'hostpair-publish-'));
  const output = execFileSync(process.execPath, [npm, 'pack', '--json', '--pack-destination', directory], {
    cwd: root,
    encoding: 'utf8',
    timeout: 180_000
  });
  const start = output.indexOf('[');
  if (start < 0) throw new Error('npm pack did not return a package list.');
  const packed = JSON.parse(output.slice(start))[0];
  const files = (packed.files || []).map((item) => item.path);
  assertPublishablePack(files);
  const bytes = readFileSync(join(directory, packed.filename));
  return { directory, filename: packed.filename, bytes, files };
}

function readPublicText(filePath) {
  const text = readFileSync(filePath, 'utf8');
  assertNoSecretText(text);
  return text;
}

async function main() {
  const envPath = join(root, '.env');
  if (!existsSync(envPath)) throw new Error('Missing .env. Copy .env.example and fill in the R2 credentials.');
  const config = assertPublishConfig(resolvePublishEnv(readFileSync(envPath, 'utf8'), process.env), DOWNLOAD_PUBLIC_URL);
  const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
  const caseValues = collectLocalCaseValues(join(root, 'local'));

  const installer = await readFile(join(root, 'scripts', 'install.sh'));
  const installerPs1 = await readFile(join(root, 'scripts', 'install.ps1'));
  assertInstallerOrigin(installer.toString('utf8'));
  assertInstallerOrigin(installerPs1.toString('utf8'));

  const siteFiles = ['index.html', 'host.html', 'client.html', 'ssh.html', 'host-ssh.html', 'client-ssh.html', 'host-chatgpt.html', 'host-claude.html', 'client-chatgpt.html', 'client-claude.html', 'chatgpt.html', 'claude.html', 'another-agent.html', 'extend.html', 'styles.css', 'app.js', 'handoff.js'];
  const siteBodies = siteFiles.map((name) => {
    const text = readPublicText(join(root, 'site', name));
    assertNoLocalCaseText(text, caseValues);
    const type = name.endsWith('.css')
      ? 'text/css; charset=utf-8'
      : name.endsWith('.js')
        ? 'text/javascript; charset=utf-8'
        : 'text/html; charset=utf-8';
    return [`${PRODUCT_PREFIX}/${name}`, { body: text, type, pointer: true }];
  });

  const packed = packPackage();
  try {
    const digest = sha256(packed.bytes);
    const manifest = buildManifest({ version, tarball: packed.filename, digest });
    const latest = `${JSON.stringify({ version, tarball: packed.filename }, null, 2)}\n`;
    const sums = `${digest}  ${packed.filename}\n`;
    const bodies = new Map([
      [`${PRODUCT_PREFIX}/${version}/${packed.filename}`, { body: packed.bytes, type: 'application/gzip', pointer: false }],
      [`${PRODUCT_PREFIX}/${version}/manifest.json`, { body: `${JSON.stringify(manifest, null, 2)}\n`, type: 'application/json', pointer: false }],
      [`${PRODUCT_PREFIX}/${version}/SHA256SUMS`, { body: sums, type: 'text/plain; charset=utf-8', pointer: false }],
      [`${PRODUCT_PREFIX}/${version}/install.sh`, { body: installer, type: 'text/x-shellscript; charset=utf-8', pointer: false }],
      [`${PRODUCT_PREFIX}/${version}/install.ps1`, { body: installerPs1, type: 'text/plain; charset=utf-8', pointer: false }],
      [`${PRODUCT_PREFIX}/install`, { body: installer, type: 'text/x-shellscript; charset=utf-8', pointer: true }],
      [`${PRODUCT_PREFIX}/install.sh`, { body: installer, type: 'text/x-shellscript; charset=utf-8', pointer: true }],
      [`${PRODUCT_PREFIX}/install.ps1`, { body: installerPs1, type: 'text/plain; charset=utf-8', pointer: true }],
      [`${PRODUCT_PREFIX}/latest.json`, { body: latest, type: 'application/json', pointer: true }],
      ...siteBodies
    ]);

    const htmlPages = siteFiles.filter((name) => name.endsWith('.html'));
    for (const name of htmlPages) {
      const target = `${DOWNLOAD_PUBLIC_URL}/${PRODUCT_PREFIX}/${name}`;
      const redirect = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="refresh" content="0; url=${target}">
  <link rel="canonical" href="${target}">
  <title>HostPair</title>
</head>
<body>
  <p>cc-toolbox is now HostPair. Continue at <a href="${target}">${target}</a>.</p>
</body>
</html>
`;
      bodies.set(`${LEGACY_PREFIX}/${name}`, { body: redirect, type: 'text/html; charset=utf-8', pointer: true });
    }
    bodies.set(`${LEGACY_PREFIX}/${version}/${packed.filename}`, { body: packed.bytes, type: 'application/gzip', pointer: false });
    bodies.set(`${LEGACY_PREFIX}/${version}/manifest.json`, { body: `${JSON.stringify(manifest, null, 2)}\n`, type: 'application/json', pointer: false });
    bodies.set(`${LEGACY_PREFIX}/${version}/SHA256SUMS`, { body: sums, type: 'text/plain; charset=utf-8', pointer: false });
    bodies.set(`${LEGACY_PREFIX}/install`, { body: installer, type: 'text/x-shellscript; charset=utf-8', pointer: true });
    bodies.set(`${LEGACY_PREFIX}/install.sh`, { body: installer, type: 'text/x-shellscript; charset=utf-8', pointer: true });
    bodies.set(`${LEGACY_PREFIX}/install.ps1`, { body: installerPs1, type: 'text/plain; charset=utf-8', pointer: true });
    bodies.set(`${LEGACY_PREFIX}/latest.json`, { body: latest, type: 'application/json', pointer: true });

    for (const [key, object] of bodies) {
      if (typeof object.body === 'string' || Buffer.isBuffer(object.body)) {
        const text = Buffer.isBuffer(object.body) ? object.body.toString('utf8') : object.body;
        if (!key.endsWith('.tgz')) {
          assertNoSecretText(text);
          assertNoLocalCaseText(text, caseValues);
        }
      }
    }

    const client = new S3Client({
      region: 'auto',
      endpoint: config.endpoint,
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey }
    });

    for (const [key, object] of bodies) {
      await client.send(new PutObjectCommand({
        Bucket: config.bucket,
        Key: key,
        Body: object.body,
        ContentType: object.type,
        CacheControl: object.pointer ? 'public, max-age=60' : 'public, max-age=31536000, immutable'
      }));
      console.log(`Uploaded ${key}`);
    }

    await assertPublicRelease(config.publicUrl, version);
    console.log(`Published HostPair ${version} to ${config.publicUrl}/${PRODUCT_PREFIX}/`);
  } finally {
    await rm(packed.directory, { recursive: true, force: true });
  }
}

const mainFile = fileURLToPath(import.meta.url);
if (process.argv[1] && resolve(process.argv[1]) === resolve(mainFile)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
