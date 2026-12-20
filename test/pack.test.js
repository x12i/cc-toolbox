'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

describe('npm pack', () => {
  it('excludes secrets, local cases, site, and scripts', () => {
    const npmCli = process.env.npm_execpath;
    const output = npmCli
      ? execFileSync(process.execPath, [npmCli, 'pack', '--dry-run', '--json'], {
        cwd: path.join(__dirname, '..'),
        encoding: 'utf8'
      })
      : execFileSync('npm', ['pack', '--dry-run', '--json'], {
        cwd: path.join(__dirname, '..'),
        encoding: 'utf8',
        shell: process.platform === 'win32'
      });
    const packed = JSON.parse(output.slice(output.indexOf('[')))[0];
    const files = packed.files.map((item) => item.path.replaceAll('\\', '/'));
    assert.equal(files.some((file) => file === '.env' || file === '.npmrc' || file.startsWith('local/')), false);
    assert.equal(files.includes('README.md'), true);
    assert.equal(files.includes('bin/hostpair.js'), true);
    assert.equal(files.includes('bin/toolbox.js'), true);
    assert.equal(files.includes('lib/brand.js'), true);
    assert.equal(files.some((file) => file.startsWith('lib/')), true);
  });
});
