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
const PASSWORD = 'password-1';
const login = (area, email, password = PASSWORD) => call(`/${area}/auth/login`, { json: { email, password } });
const staffSignIn = async (...args) => {
  const res = await login(...args);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return res.body.token;
};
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

test('blocking, switching off and changed sign-in details end sign-ins for good', async () => {
  await store.insert('staff', { staffId: 'ST-1', name: 'Super', email: 'super@example.com', passwordHash: await store.hashPassword(PASSWORD), role: 'SUPER_ADMIN' });
  const boss = await staffSignIn('super-admin', 'super@example.com');
  const person = { name: 'Asha Admin', email: 'asha@example.com', role: 'ADMIN', active: true };
  const { staffId } = (await call('/super-admin/staff', { token: boss, json: { ...person, password: PASSWORD } })).body;
  const change = async (over) => assert.equal((await call(`/super-admin/staff/${staffId}`, { token: boss, method: 'PUT', json: { ...person, ...over } })).status, 200);
  const first = await staffSignIn('admin', person.email);
  await change({ active: false });
  await change({ active: true });
  assert.equal(await works('admin', first), false); // switched on again, but the old sign-in stays ended
  const second = await staffSignIn('admin', person.email);
  await change({ name: 'Asha Verma', mobile: '9000000002' });
  assert.equal(await works('admin', second), true);
  await change({ password: 'password-2' });
  assert.equal(await works('admin', second), false);
  assert.equal((await login('admin', person.email)).status, 400);
  const third = await staffSignIn('admin', person.email, 'password-2');
  await change({ email: 'asha.verma@example.com' });
  assert.equal(await works('admin', third), false);
  await staffSignIn('admin', 'asha.verma@example.com', 'password-2');

  const brand = await signIn('advertiser', '9200000001');
  const { id } = (await call('/advertiser/profile', { token: brand })).body;
  for (const active of [false, true]) assert.equal((await call(`/super-admin/advertisers/${id}/active`, { token: boss, json: { active } })).status, 200);
  assert.equal(await works('advertiser', brand), false);
});

test('staff change their own account, and the database holds only a hash', async () => {
  const boss = await staffSignIn('super-admin', 'super@example.com');
  const branch = await call('/super-admin/branches', { token: boss, json: { name: 'Jaipur', city: 'Jaipur', districts: ['Jaipur'] } });
  const own = { name: 'Farhan', email: 'farhan@example.com', mobile: '' };
  const added = await call('/super-admin/staff', { token: boss, json: { ...own, role: 'FIELD_EXECUTIVE', branchId: branch.body.branchId, password: PASSWORD } });
  assert.ok(!JSON.stringify(added.body).includes('assword'));
  const [here, elsewhere] = [await staffSignIn('field-executive', own.email), await staffSignIn('field-executive', own.email)];
  const save = (json, token = here) => call('/field-executive/profile', { token, method: 'PUT', json: { ...own, ...json } });

  // Name and mobile need no password; a role in the request is ignored.
  assert.equal((await save({ name: 'Farhan Ali', mobile: '9000000044', role: 'ADMIN' })).body.role, 'FIELD_EXECUTIVE');
  for (const json of [{ newPassword: 'password-3' }, { newPassword: 'password-3', currentPassword: 'wrong' }, { email: 'new@example.com' }]) assert.ok((await save(json)).body.error.fields.currentPassword);
  assert.equal((await save({ email: 'super@example.com', currentPassword: PASSWORD })).status, 409);
  assert.equal((await save({ email: 'farhan.ali@example.com', newPassword: 'password-3', currentPassword: PASSWORD })).status, 200);
  assert.deepEqual([await works('field-executive', here), await works('field-executive', elsewhere)], [true, false]);
  assert.equal((await login('field-executive', own.email)).status, 400);
  await staffSignIn('field-executive', 'farhan.ali@example.com', 'password-3');

  const saved = await mongoose.model('Staff').findOne({ email: 'farhan.ali@example.com' }).lean();
  assert.match(saved.passwordHash, /^scrypt:/);
  assert.ok(!JSON.stringify(saved).includes('password-3'));
  for (const url of ['/super-admin/staff', '/super-admin/profile', '/super-admin/activity']) assert.ok(!/passwordHash|scrypt:/.test(JSON.stringify((await call(url, { token: boss })).body)), url);
  // The Staff page is no way around the present password for the own account.
  const me = (await call('/super-admin/profile', { token: boss })).body;
  assert.equal((await call(`/super-admin/staff/${me.staffId}`, { token: boss, method: 'PUT', json: { ...me, password: 'password-9' } })).status, 409);
});

test('an email is locked after 10 wrong passwords, and only that one', async () => {
  for (let n = 0; n < 10; n += 1) assert.equal((await login('super-admin', 'guess@example.com', 'wrong')).status, 400);
  assert.equal((await login('super-admin', 'guess@example.com', 'wrong')).status, 429);
  assert.equal((await login('super-admin', 'super@example.com')).status, 200);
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
    [live, /OTP_DRIVER/], [{ ...live, OTP_DRIVER: 'test' }, /OTP_TEST_NUMBERS/], [{ ...live, OTP_DRIVER: 'test', OTP_TEST_NUMBERS: '9876543210,12' }, /OTP_TEST_NUMBERS/], [{ ...live, CORS_ORIGINS: '*' }, /CORS_ORIGINS/],
  ].map(async ([over, message]) => {
    const res = await start(over);
    assert.equal(res.status, 1);
    assert.match(res.stderr, message);
    assert.doesNotMatch(res.stderr, /s3cretpw/);
  }));
  assert.equal((await start({ ...live, OTP_DRIVER: 'test', OTP_TEST_NUMBERS: '9876543210, 9000000201' })).status, 0);
});

test('the trial mode for OTPs works only for listed numbers', async () => {
  const code = `const { sms } = await import(${JSON.stringify(new URL('../src/integrations/sms.js', import.meta.url).href)});
    sms.check('9876543210'); try { sms.check('9876543211'); } catch (err) { console.log(err.status, err.message); }`;
  const out = await new Promise((done) => execFile(process.execPath, ['--input-type=module', '-e', code], { env: { ...process.env, OTP_DRIVER: 'test', OTP_TEST_NUMBERS: '9876543210' } }, (err, stdout, stderr) => done(stdout + stderr)));
  assert.match(out, /^400 SMS is not connected yet/);
});
