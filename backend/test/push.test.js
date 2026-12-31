/** Device tokens and what is sent to them. Nothing leaves the computer: the sender is replaced. */
import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MONGO_BINARY } from '../scripts/mongo-version.js';

Object.assign(process.env, { NODE_ENV: 'test', JWT_SECRET: 'test-secret-'.repeat(4), OTP_DRIVER: 'console', STORAGE_DRIVER: 'local', FIREBASE_SERVICE_ACCOUNT: '' });
const { createApp } = await import('../src/app.js');
const { connectDb, disconnectDb } = await import('../src/config/db.js');
const { PUSH_TOKENS } = await import('../src/core/push-tokens.js');
const { platformStore: store } = await import('../src/modules/platform/platform.js');
const { setPushSender } = await import('../src/modules/push/push.service.js');

const PASSWORD = 'password-1';
let mongo, server, base, owner;
let sent = [];
const dead = new Set();
before(async () => {
  mongo = await MongoMemoryServer.create({ binary: MONGO_BINARY });
  await connectDb(mongo.getUri('push'));
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
  setPushSender(async (messages) => { sent.push(...messages); return messages.map((m) => ({ ok: !dead.has(m.token), gone: dead.has(m.token) })); });
  for (const [staffId, email, role] of [['ST-1', 'admin@example.com', 'ADMIN'], ['ST-2', 'manager@example.com', 'BRANCH_MANAGER']]) {
    await store.insert('staff', { staffId, name: role, email, role, branchId: role === 'ADMIN' ? '' : 'BR-1', passwordHash: await store.hashPassword(PASSWORD) });
  }
  const { body } = await call('/owner/auth/otp/request', { json: { mobile: '9100000001' } });
  owner = (await call('/owner/auth/otp/verify', { json: { mobile: '9100000001', otp: body.devOtp } })).body;
});
after(async () => { setPushSender(null); server?.close(); await disconnectDb(); await mongo?.stop(); });
beforeEach(() => { sent = []; });

async function call(url, { token, method, json } = {}) {
  const res = await fetch(base + url, { method: method ?? (json ? 'POST' : 'GET'), headers: { ...(token && { Authorization: `Bearer ${token}` }), 'Content-Type': 'application/json' }, body: json && JSON.stringify(json) });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}
const signIn = async (area, email) => (await call(`/${area}/auth/login`, { json: { email, password: PASSWORD } })).body.token;
const register = async (area, token, device, platform = 'web') => (await call(`/${area}/auth/push-token`, { token, method: 'PUT', json: { platform, token: device.padEnd(30, '-') } })).status;
const saved = async (platform) => (await PUSH_TOKENS[platform].find().lean()).map((t) => `${t.area} ${t.subject} ${t.token.replace(/-+$/, '')}`).sort();
/** Sending happens in the background. */
const settle = () => new Promise((r) => setTimeout(r, 150));

test('web and app tokens are stored separately, one record for each panel, and leave with the sign-in', async () => {
  const [admin, manager] = [await signIn('admin', 'admin@example.com'), await signIn('branch-manager', 'manager@example.com')];
  assert.equal((await call('/admin/auth/push-token', { method: 'PUT', json: { platform: 'web', token: 'x'.repeat(30) } })).status, 401);
  assert.equal(await register('admin', admin, 'computer', 'fridge'), 400);
  assert.equal(await register('admin', admin, 'computer'), 204);
  assert.equal(await register('admin', admin, 'computer'), 204); // repeating changes nothing
  assert.equal(await register('branch-manager', manager, 'computer'), 204); // the same browser
  assert.equal(await register('owner', owner.token, 'phone', 'app'), 204);
  assert.deepEqual([await saved('web'), await saved('app')], [['admin ST-1 computer', 'branch-manager ST-2 computer'], [`owner ${owner.user.id} phone`]]);
  assert.deepEqual((await mongoose.connection.db.listCollections().toArray()).map((c) => c.name).filter((n) => n.startsWith('push')).sort(), ['push_tokens_app', 'push_tokens_web']);

  // Firebase gave this browser a new token: the old one goes.
  await register('admin', admin, 'computer2');
  assert.deepEqual(await saved('web'), ['admin ST-1 computer2', 'branch-manager ST-2 computer']);
  await call('/admin/auth/logout', { token: admin, method: 'POST' });
  assert.deepEqual(await saved('web'), ['branch-manager ST-2 computer']);
  await call('/branch-manager/auth/logout-all', { token: manager, method: 'POST' });
  assert.deepEqual(await saved('web'), []);
});

test('every bell message goes to the devices of the right person only', async () => {
  const admin = await signIn('admin', 'admin@example.com');
  const manager = await signIn('branch-manager', 'manager@example.com');
  await register('admin', admin, 'office');
  await register('branch-manager', manager, 'branch');
  const [branch] = [await store.insert('branches', { branchId: 'BR-1', name: 'Jaipur', city: 'Jaipur', districts: ['Jaipur'] })];
  assert.ok(branch);
  await store.insert('alerts', { to: 'staff:ST-2', type: 'NEW_LEAD', title: 'New wall lead', body: 'MW-1 in Jaipur', link: '/leads/MW-1' });
  await settle();
  assert.equal(sent.length, 1);
  const { id, ...data } = sent[0].data;
  assert.ok(id);
  assert.deepEqual(data, { type: 'NEW_LEAD', title: 'New wall lead', body: 'MW-1 in Jaipur', link: '/leads/MW-1', area: 'branch-manager' });
  assert.equal(sent[0].notification, undefined); // the browser page shows it itself

  sent = [];
  await store.insert('notifications', { ownerId: owner.user.id, type: 'APPROVED', title: 'Wall approved', body: 'Congratulations', leadId: 'MW-1' });
  await settle();
  assert.deepEqual(sent.map((m) => [m.token.replace(/-+$/, ''), m.notification.title, m.data.link, m.data.area]), [['phone', 'Wall approved', '/walls/MW-1', 'owner']]);
});

test('a device that is gone is forgotten, and a Firebase failure never stops the work', async () => {
  dead.add('office'.padEnd(30, '-'));
  await store.insert('alerts', { to: 'staff:ST-1', type: 'NEW_ENQUIRY', title: 'New enquiry', body: 'Hello', link: '/enquiries' });
  await settle();
  assert.deepEqual(await saved('web'), ['branch-manager ST-2 branch']);
  setPushSender(async () => { throw new Error('Firebase is down'); });
  assert.ok((await store.insert('alerts', { to: 'staff:ST-2', type: 'NEW_ENQUIRY', title: 'New enquiry', body: 'Hello', link: '/enquiries' })).id);
  await settle();
});
