/** Sign-in records, sign-out and the settings check. */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MONGO_BINARY } from '../scripts/mongo-version.js';

const SECRET = 'test-secret-'.repeat(4);
Object.assign(process.env, { NODE_ENV: 'test', JWT_SECRET: SECRET, OTP_DRIVER: 'console', STORAGE_DRIVER: 'local' });
const { createApp } = await import('../src/app.js');
const { connectDb, disconnectDb } = await import('../src/config/db.js');
const { platformStore: store } = await import('../src/modules/platform/platform.js');

let mongo, server, base;
before(async () => {
  mongo = await MongoMemoryServer.create({ binary: MONGO_BINARY });
  await connectDb(mongo.getUri('test'));
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
});
after(async () => {
  server?.close();
  await disconnectDb();
  await mongo?.stop();
});

async function call(url, { token, method, json } = {}) {
  const res = await fetch(base + url, {
    method: method ?? (json ? 'POST' : 'GET'),
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(json && { 'Content-Type': 'application/json' }) }, body: json && JSON.stringify(json),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}
/** Lets the next OTP go out without the 30-second wait. */
const skipWait = () => mongoose.model('Otp').updateMany({}, { sentAt: new Date(0) });
async function signIn(area, mobile) {
  await skipWait();
  const { body } = await call(`/${area}/auth/otp/request`, { json: { mobile } });
  const res = await call(`/${area}/auth/otp/verify`, { json: { mobile, otp: body.devOtp } });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return res.body.token;
}
const works = async (area, token) => (await call(`/${area}/profile`, { token })).status === 200;

test('a sign-in is saved in the database, without the token itself', async () => {
  const token = await signIn('owner', '9100000001');
  const [saved] = await mongoose.model('Session').find().lean();
  const { sub, jti, exp } = jwt.decode(token);
  assert.equal(saved.subject, sub);
  assert.equal(saved.audience, 'owner');
  assert.ok(Math.abs(saved.expiresAt / 1000 - exp) < 5);
  assert.ok(!JSON.stringify(saved).includes(jti) && !JSON.stringify(saved).includes(token));
});

test('sign-out ends one device, sign-out everywhere ends all', async () => {
  const [phone, tablet, other] = [await signIn('owner', '9100000002'), await signIn('owner', '9100000002'), await signIn('owner', '9100000003')];
  assert.equal((await call('/owner/auth/logout', { token: phone, method: 'POST' })).status, 204);
  assert.equal(await works('owner', phone), false);
  assert.equal(await works('owner', tablet), true);
  const again = await signIn('owner', '9100000002');
  assert.equal((await call('/owner/auth/logout-all', { token: again, method: 'POST' })).status, 204);
  assert.deepEqual([await works('owner', tablet), await works('owner', again), await works('owner', other)], [false, false, true]);
});

test('a person sees only the own sign-ins', async () => {
  const [mine] = [await signIn('owner', '9100000005'), await signIn('owner', '9100000006')];
  await signIn('owner', '9100000005');
  const { body } = await call('/owner/auth/sessions', { token: mine });
  assert.deepEqual(body.map((s) => s.current).sort(), [false, true]);
  assert.ok(!JSON.stringify(body).includes('tokenHash'));
  assert.equal((await call('/owner/auth/sessions')).status, 401);
});

test('a backup can be put back into an empty database, and never over existing data', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'merawall-backup-'));
  const run = (db, ...args) => new Promise((done) => execFile(process.execPath, [fileURLToPath(new URL('../scripts/backup.js', import.meta.url)), ...args], { env: { ...process.env, MONGODB_URI: mongo.getUri(db), BACKUP_DIR: folder } }, (err, stdout, stderr) => done({ status: err ? err.code : 0, stdout, stderr })));
  try {
    await signIn('owner', '9100000007');
    const saved = await run('test');
    assert.equal(saved.status, 0, saved.stderr);
    const copy = path.join(folder, fs.readdirSync(folder)[0]);
    assert.ok(!fs.readdirSync(copy).includes('sessions.json'));
    assert.equal((await run('test', 'restore', copy)).status, 1);
    const back = await run('restored', 'restore', copy);
    assert.equal(back.status, 0, back.stderr);
    const owners = (db) => mongoose.connection.useDb(db).collection('owners').find().sort({ _id: 1 }).toArray();
    assert.ok((await owners('test')).length > 0);
    assert.deepEqual(await owners('restored'), await owners('test')); // same ids and dates, not text
  } finally { fs.rmSync(folder, { recursive: true, force: true }); }
});

test('forged, changed and unknown tokens are refused', async () => {
  const good = await signIn('owner', '9100000004');
  const { sub, jti } = jwt.decode(good);
  const make = (payload, secret, options) => jwt.sign(payload, secret, { subject: sub, audience: 'owner', issuer: 'merawall', jwtid: jti, expiresIn: 60, ...options });
  assert.equal(await works('owner', make({}, SECRET)), true); // the helper itself makes valid tokens
  const bad = {
    'other secret': make({}, 'another-secret-'.repeat(4)), 'no session': make({}, SECRET, { jwtid: 'unknown' }), 'other person': make({}, SECRET, { subject: '507f1f77bcf86cd799439011' }),
    expired: make({}, SECRET, { expiresIn: -5 }), 'other issuer': make({}, SECRET, { issuer: 'x' }), 'other audience': make({}, SECRET, { audience: 'staff' }),
    unsigned: `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${good.split('.')[1]}.`,
  };
  for (const [name, token] of Object.entries(bad)) assert.equal((await call('/owner/profile', { token })).status, 401, name);
});

test('blocking, switching off and a changed number end sign-ins for good', async () => {
  await store.insert('staff', { staffId: 'ST-1', name: 'Super', mobile: '9000000001', role: 'SUPER_ADMIN' });
  const boss = await signIn('super-admin', '9000000001');
  const person = { name: 'Asha Admin', mobile: '9000000002', role: 'ADMIN', active: true };
  const { staffId } = (await call('/super-admin/staff', { token: boss, json: person })).body;
  const change = async (over) => assert.equal((await call(`/super-admin/staff/${staffId}`, { token: boss, method: 'PUT', json: { ...person, ...over } })).status, 200);
  const first = await signIn('admin', person.mobile);
  await change({ active: false });
  await change({ active: true });
  assert.equal(await works('admin', first), false); // switched on again, but the old sign-in stays ended
  const second = await signIn('admin', person.mobile);
  await change({ name: 'Asha Verma' });
  assert.equal(await works('admin', second), true);
  await change({ mobile: '9000000003' });
  assert.equal(await works('admin', second), false);

  const brand = await signIn('advertiser', '9200000001');
  const { id } = (await call('/advertiser/profile', { token: brand })).body;
  for (const active of [false, true]) assert.equal((await call(`/super-admin/advertisers/${id}/active`, { token: boss, json: { active } })).status, 200);
  assert.equal(await works('advertiser', brand), false);
});

test('a number gets at most 10 OTPs an hour', async () => {
  const ask = async (mobile) => { await skipWait(); return (await call('/owner/auth/otp/request', { json: { mobile } })).status; };
  // Counted in the database, so it also holds when requests come from many addresses.
  for (let n = 0; n < 9; n += 1) await (await import('../src/modules/auth/otp.model.js')).countOtp('owner:9100000009', 3_600_000);
  assert.equal(await ask('9100000009'), 200);
  assert.equal(await ask('9100000009'), 429);
  assert.equal(await ask('9100000008'), 200);
  await mongoose.model('OtpCount').updateOne({ _id: 'owner:9100000009' }, { expiresAt: new Date(0) });
  assert.equal(await ask('9100000009'), 200); // a new hour
});

test('the backend refuses to start with unsafe settings and never prints them', async () => {
  const start = (over) => new Promise((done) => execFile(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(new URL('../src/config/db.js', import.meta.url).href)}).then((m) => console.log(m.dbLabel))`], { env: { ...process.env, ...over } }, (err, stdout, stderr) => done({ status: err ? err.code : 0, stdout, stderr })));
  const good = { JWT_SECRET: SECRET, MONGODB_URI: 'mongodb+srv://meera:s3cretpw@cluster0.abc.mongodb.net/?retryWrites=true' };
  const fine = await start(good);
  assert.equal(fine.status, 0, fine.stderr);
  assert.match(fine.stdout, /remote database "merawall" on cluster0\.abc\.mongodb\.net/);
  assert.doesNotMatch(fine.stdout, /meera|s3cretpw/);
  const live = { ...good, NODE_ENV: 'production', CORS_ORIGINS: 'https://example.com' };
  await Promise.all([
    [{ ...good, JWT_SECRET: '' }, /JWT_SECRET/], [{ ...good, JWT_SECRET: 'short' }, /JWT_SECRET/], [{ ...good, MONGODB_URI: 'mongodb+srv://u:<db_password>@c.mongodb.net' }, /placeholder/],
    [live, /OTP_DRIVER/], [{ ...live, CORS_ORIGINS: '*' }, /CORS_ORIGINS/],
  ].map(async ([over, message]) => {
    const res = await start(over);
    assert.equal(res.status, 1);
    assert.match(res.stderr, message);
    assert.doesNotMatch(res.stderr, /s3cretpw/);
  }));
});
