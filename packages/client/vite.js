import path from 'node:path';
import { fileURLToPath } from 'node:url';
import preset from '@merawall/ui/tailwind-preset';
import react from '@vitejs/plugin-react';
import autoprefixer from 'autoprefixer';
import tailwindcss from 'tailwindcss';
import { loadEnv } from 'vite';
import { APPS } from '../../apps.config.js';

const repo = fileURLToPath(new URL('../..', import.meta.url));
const frontend = path.join(repo, 'frontend');
const slash = (p) => p.replaceAll('\\', '/');

/** '' also loads names without the VITE_ prefix. Those stay here and never reach the browser. */
export function readEnv(mode) {
  const env = loadEnv(mode, frontend, '');
  if (!['demo', 'api'].includes(env.VITE_DATA_MODE)) throw new Error('VITE_DATA_MODE must be "demo" or "api". Copy frontend/.env.example to frontend/.env');
  return env;
}

/** The complete Vite configuration of one client. All of them read the same frontend/.env. `theme` replaces design tokens of the preset. */
export function defineClient(name, { theme = {} } = {}) {
  const root = path.join(frontend, name);
  return ({ mode }) => {
    readEnv(mode);
    return {
      root,
      base: APPS.find((a) => a.name === name).base,
      envDir: frontend,
      plugins: [react()],
      css: {
        postcss: {
          plugins: [
            tailwindcss({ presets: [preset], theme: { extend: theme }, content: [`${slash(root)}/index.html`, `${slash(root)}/src/**/*.{js,jsx}`, `${slash(repo)}/packages/{ui,client,panel}/src/**/*.jsx`] }),
            autoprefixer(),
          ],
        },
      },
      build: { emptyOutDir: true },
    };
  };
}
