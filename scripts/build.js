/**
 * Builds every client into frontend/<name>/dist, one after another to keep memory use low.
 * Names pick only some of them: npm run build -- owner-app
 * --together also collects them in one dist folder, each under its own path, to host all on one domain.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { APPS } from '../apps.config.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const mode = process.argv.includes('api') ? 'api' : 'production';
const picked = APPS.filter((a) => process.argv.includes(a.name));
for (const { name } of picked.length ? picked : APPS) await build({ configFile: path.join(root, 'frontend', name, 'vite.config.js'), mode, logLevel: 'warn' }).then(() => console.log(`Built ${name}`));

if (process.argv.includes('--together')) {
  const site = path.join(root, 'dist');
  fs.rmSync(site, { recursive: true, force: true });
  for (const { name, base } of APPS) fs.cpSync(path.join(root, 'frontend', name, 'dist'), path.join(site, base), { recursive: true });
  fs.copyFileSync(path.join(root, 'packages/client/push-sw.js'), path.join(site, 'push-sw.js'));
  console.log('Collected all of them in dist');
}
