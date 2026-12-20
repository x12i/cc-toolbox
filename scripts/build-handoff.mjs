import { copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outfile = join(root, 'site', 'handoff.js');

await esbuild.build({
  entryPoints: [join(root, 'site', 'handoff-src.js')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2018'],
  outfile,
  logLevel: 'info'
});

copyFileSync(outfile, join(root, 'lib', 'share-ui', 'handoff.js'));
