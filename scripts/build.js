/**
 * Builds every client into apps/<name>/dist, one after another to keep memory use low.
 * Names pick only some of them: npm run build -- owner-app
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { APPS } from '../apps.config.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const mode = process.argv.includes('api') ? 'api' : 'production';
const picked = APPS.filter((a) => process.argv.includes(a.name));
for (const { name } of picked.length ? picked : APPS) await build({ configFile: path.join(root, 'apps', name, 'vite.config.js'), mode, logLevel: 'warn' }).then(() => console.log(`Built ${name}`));
