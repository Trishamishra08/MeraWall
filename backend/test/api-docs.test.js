/** docs/API.md must list every route, and no route that does not exist. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (file) => fs.readFileSync(new URL(file, root), 'utf8');
const inCode = (file, area) => [...read(file).matchAll(/^\s*\['(GET|POST|PUT|DELETE)', '(\/[^']*)'/gm)].map(([, method, path]) => `${method} ${area}${path}`);
const inRouter = (file, area) => [...read(file).matchAll(/router\.(get|post|put|delete)\('(\/[^']*)'/g)].map(([, method, path]) => `${method.toUpperCase()} ${area}${path === '/' ? '' : path}`);

test('docs/API.md matches the code', () => {
  const [staffBookings, advertiserBookings] = read('packages/platform/src/bookings.js').split('export function advertiserBookingRoutes');
  const pick = (source, area) => [...source.matchAll(/^\s*\['(GET|POST|PUT|DELETE)', '(\/[^']*)'/gm)].map(([, method, path]) => `${method} ${area}${path}`);
  const p = 'packages/platform/src/';
  const m = 'backend/src/modules/';
  const code = [
    ...['leads', 'money', 'team', 'site', 'core', 'index'].flatMap((f) => inCode(`${p}${f}.js`, '/admin')), ...pick(staffBookings, '/admin'),
    ...['advertiser', 'core'].flatMap((f) => inCode(`${p}${f}.js`, '/advertiser')), ...pick(advertiserBookings, '/advertiser'),
    ...inRouter(`${m}auth/auth.routes.js`, '/<area>/auth'), ...inRouter(`${m}content/content.routes.js`, '/content'), ...inRouter(`${m}public/public.routes.js`, '/public'),
    ...inRouter(`${m}leads/lead.owner.routes.js`, '/owner/walls'), ...inRouter(`${m}owners/owner.routes.js`, '/owner/profile'),
    ...inRouter(`${m}notifications/notification.routes.js`, '/owner/notifications'), ...inRouter(`${m}payments/payment.routes.js`, '/owner/payments'), 'GET /health',
  ];
  const docs = [...read('docs/API.md').matchAll(/^\| (GET|POST|PUT|DELETE) \| `([^`]+)`/gm)].map(([, method, path]) => `${method} ${path}`);
  assert.deepEqual([...new Set(docs)].sort(), [...new Set(code)].sort());
  assert.equal(docs.length, new Set(docs).size);
});
