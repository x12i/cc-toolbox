'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');

const root = join(__dirname, '..');

describe('publish helpers', () => {
  it('accepts the download bucket config shape', async () => {
    const lib = await import(pathToFileURL(join(root, 'scripts', 'publish-download-lib.mjs')).href);
    const config = lib.assertPublishConfig({
      CLOUDFLARE_ACCOUNT_ID: 'abc123',
      R2_ACCESS_KEY_ID: 'key',
      R2_SECRET_ACCESS_KEY: 'secret',
      R2_BUCKET: 'x12i-download',
      R2_ENDPOINT: 'https://abc123.r2.cloudflarestorage.com',
      DOWNLOAD_PUBLIC_URL: 'https://download.x12i.com'
    });
    assert.equal(config.bucket, 'x12i-download');
  });

  it('rejects secret markers and installer origin drift', async () => {
    const lib = await import(pathToFileURL(join(root, 'scripts', 'publish-download-lib.mjs')).href);
    assert.throws(() => lib.assertNoSecretText('R2_SECRET_ACCESS_KEY=abc'), /deploy credentials/);
    const installer = readFileSync(join(root, 'scripts', 'install.sh'), 'utf8');
    lib.assertInstallerOrigin(installer);
  });

  it('rejects local case values in public text', async () => {
    const lib = await import(pathToFileURL(join(root, 'scripts', 'publish-download-lib.mjs')).href);
    assert.throws(() => lib.assertNoLocalCaseText('connect dev@build-box', ['build-box']), /local case value/);
    const values = lib.collectLocalCaseValues(join(root, 'missing-local-dir'));
    assert.deepEqual(values, []);
  });
});
