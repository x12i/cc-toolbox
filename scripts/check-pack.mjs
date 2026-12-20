import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertPublishablePack } from './publish-download-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const npm = process.env.npm_execpath;
if (!npm) throw new Error('Run this command with npm run pack:check.');

const output = execFileSync(process.execPath, [npm, 'pack', '--dry-run', '--json'], {
  cwd: root,
  encoding: 'utf8'
});
const start = output.indexOf('[');
const packed = JSON.parse(output.slice(start))[0];
const files = (packed.files || []).map((item) => item.path);
assertPublishablePack(files);

const forbidden = ['.env', '.npmrc', 'local/', 'scripts/', 'site/', 'test/'];
for (const file of files) {
  const normalized = file.replaceAll('\\', '/');
  if (forbidden.some((item) => normalized === item.replace(/\/$/, '') || normalized.startsWith(item))) {
    throw new Error(`Pack includes unexpected file: ${file}`);
  }
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
if (pkg.version !== packed.version) throw new Error('Packed version does not match package.json.');
console.log(`Pack check passed for ${pkg.name}@${pkg.version} (${files.length} files).`);
