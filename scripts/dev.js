/**
 * All clients on one address, so they share sign-in storage and demo data.
 *   node scripts/dev.js             development, demo mode
 *   node scripts/dev.js --mode api  development, with the backend
 *   node scripts/dev.js --built     serves what "npm run build" produced
 * A client is started only when it is first opened, which keeps memory use low.
 */
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createServer } from 'vite';
import { readEnv } from '@merawall/client/vite';
import { APPS } from '../apps.config.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const built = process.argv.includes('--built');
const mode = process.argv.includes('api') ? 'api' : 'development';
const env = readEnv(mode);
const port = built ? 5190 : Number(env.PORT) || 5180;
const app = express().disable('x-powered-by');
const server = http.createServer(app);

/** Passes API calls and pictures to the backend. */
function toBackend(req, res) {
  const target = new URL(req.originalUrl, env.API_PROXY || 'http://localhost:4000');
  const onward = http.request(target, { method: req.method, headers: { ...req.headers, host: target.host } }, (answer) => {
    res.writeHead(answer.statusCode, answer.headers);
    answer.pipe(res);
  });
  onward.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end(); });
  req.pipe(onward);
}
app.use(['/api', '/media'], toBackend);

// Shows notifications for all of them, so it is not inside one client.
app.get('/push-sw.js', (_req, res) => res.sendFile(path.join(root, 'packages/client/push-sw.js')));

const started = new Map();
function start({ name }) {
  if (!started.has(name)) {
    started.set(name, createServer({
      configFile: path.join(root, 'frontend', name, 'vite.config.js'), mode, appType: 'spa', clearScreen: false, server: { middlewareMode: true, hmr: { server } },
    }));
  }
  return started.get(name);
}

// '/' and addresses without the last slash go to the right place.
app.get('/', (_req, res) => res.redirect(APPS[0].base));
app.use((req, res, next) => {
  const match = APPS.find((a) => `${req.path}/` === a.base);
  return match ? res.redirect(match.base) : next();
});

for (const client of APPS) {
  if (built) {
    const dist = path.join(root, 'frontend', client.name, 'dist');
    app.use(client.base, express.static(dist), (req, res, next) => (req.accepts('html') ? res.sendFile(path.join(dist, 'index.html')) : next()));
  } else {
    app.use(async (req, res, next) => {
      if (!req.path.startsWith(client.base)) return next();
      return (await start(client)).middlewares(req, res, next);
    });
  }
}

server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE' ? `Port ${port} is already in use. Close the other Mera Wall window, or change PORT in frontend/.env.` : err);
  process.exit(1);
});
server.listen(port, () => {
  console.log(`\n  Mera Wall is running (${built ? 'built files' : env.VITE_DATA_MODE === 'demo' ? 'demo mode' : 'with the backend'})\n`);
  for (const a of APPS) console.log(`  ${a.title.padEnd(22)} http://localhost:${port}${a.base}`);
  console.log('\n  The first opening of each takes a few seconds.\n');
});

// The Owner App used to run on port 5181. Old tabs and bookmarks are sent to its current address.
if (!built && port !== 5181) {
  http.createServer((req, res) => {
    const page = req.url.replace(/^\/owner(?=[/?]|$)/, '').replace(/^\/?/, '/');
    res.writeHead(302, { Location: `http://localhost:${port}/owner${page}` }).end();
  }).on('error', () => console.log('  Port 5181 is in use, so old Owner App links are not forwarded.')).listen(5181);
}
