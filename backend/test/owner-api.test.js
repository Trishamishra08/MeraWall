import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MONGO_BINARY } from '../scripts/mongo-version.js';

const uploads = fs.mkdtempSync(path.join(os.tmpdir(), 'merawall-test-'));
// Set before env.js loads, so a developer's .env never points tests at real data.
Object.assign(process.env, { NODE_ENV: 'test', JWT_SECRET: 'test-secret-'.repeat(4), UPLOAD_DIR: uploads, OTP_DRIVER: 'console', STORAGE_DRIVER: 'local' });

const { createApp } = await import('../src/app.js');
const { connectDb, disconnectDb } = await import('../src/config/db.js');
const { changeLeadStatus } = await import('../src/modules/leads/lead.service.js');
const { Lead } = await import('../src/modules/leads/lead.model.js');
const { startSession } = await import('../src/core/tokens.js');

let mongo, server, base;
before(async () => {
  mongo = await MongoMemoryServer.create({ binary: MONGO_BINARY });
  await connectDb(mongo.getUri('test'));
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server?.close();
  await disconnectDb();
  await mongo?.stop();
  fs.rmSync(uploads, { recursive: true, force: true });
});

async function call(url, { token, method = 'GET', json, form } = {}) {
  const res = await fetch(`${base}/api/v1${url}`, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(json && { 'Content-Type': 'application/json' }) },
    body: form ?? (json && JSON.stringify(json)),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

async function signIn(mobile) {
  const { body } = await call('/owner/auth/otp/request', { method: 'POST', json: { mobile } });
  const res = await call('/owner/auth/otp/verify', { method: 'POST', json: { mobile, otp: body.devOtp } });
  assert.equal(res.status, 200);
  return res.body.token;
}

const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(60, 1)]);
const wall = (over = {}) => ({
  clientRef: randomUUID(), ownerName: 'Ramesh Sharma', whatsapp: '9876500000', address: '12 Vijay Nagar', city: 'Indore', district: 'Indore',
  state: 'Madhya Pradesh', pincode: '452010', wallType: 'HOUSE', adMedium: 'BOTH', ownership: 'OWN', facing: 'MAIN_ROAD',
  lengthFt: '40', heightFt: '15', areaSqFt: '600', rentAmount: '5000', rentPeriod: 'MONTHLY', location: { lat: '22.75', lng: '75.89' }, ...over,
});
function form(data, files = { front: JPG, road: JPG, side: JPG }) {
  const f = new FormData();
  f.append('data', JSON.stringify(data));
  for (const [slot, bytes] of Object.entries(files)) f.append(slot, new Blob([bytes], { type: 'image/jpeg' }), `${slot}.jpg`);
  return f;
}
const submit = (token, data, files) => call('/owner/walls', { token, method: 'POST', form: form(data, files) });

test('OTP: wrong code refused, resend limited, five tries, used once', async () => {
  const mobile = '9000000001';
  const { body } = await call('/owner/auth/otp/request', { method: 'POST', json: { mobile } });
  assert.equal((await call('/owner/auth/otp/request', { method: 'POST', json: { mobile } })).status, 429);
  const wrong = body.devOtp === '111111' ? '222222' : '111111';
  const verify = (otp) => call('/owner/auth/otp/verify', { method: 'POST', json: { mobile, otp } });
  assert.equal((await verify(wrong)).status, 400);
  assert.equal((await verify(body.devOtp)).status, 200);
  assert.equal((await verify(body.devOtp)).status, 400);

  const other = '9000000002';
  const sent = await call('/owner/auth/otp/request', { method: 'POST', json: { mobile: other } });
  const bad = sent.body.devOtp === '111111' ? '222222' : '111111';
  for (let i = 0; i < 5; i += 1) await call('/owner/auth/otp/verify', { method: 'POST', json: { mobile: other, otp: bad } });
  const late = await call('/owner/auth/otp/verify', { method: 'POST', json: { mobile: other, otp: sent.body.devOtp } });
  assert.equal(late.status, 400);
});

test('an owner saves a place on the map', async () => {
  const token = await signIn('9000000089');
  const put = (over) => call('/owner/profile', { token, method: 'PUT', json: { name: 'Meena', whatsapp: '9000000089', city: 'Indore', ...over } });
  assert.deepEqual((await put({ location: { lat: 22.7196, lng: 75.8577 } })).body.location, { lat: 22.7196, lng: 75.8577 });
  assert.deepEqual((await put({})).body.location, { lat: 22.7196, lng: 75.8577 });
  assert.equal((await put({ location: { lat: 95, lng: 75 } })).status, 400);
  assert.equal((await put({ location: null })).body.location, null);
});

test('an owner adds, changes and removes a profile picture', async () => {
  const token = await signIn('9000000088');
  const put = (photo) => call('/owner/profile/photo', { token, method: 'PUT', json: { photo } });
  // Larger than the usual 100 KB limit of a request.
  const picture = `data:image/jpeg;base64,${Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(150_000)]).toString('base64')}`;
  const first = await put(picture);
  assert.equal(first.status, 200);
  assert.equal((await fetch(base + first.body.photo)).status, 200);
  await call('/owner/profile', { token, method: 'PUT', json: { name: 'Meena', whatsapp: '9000000088', city: 'Jaipur' } });
  assert.equal((await call('/owner/profile', { token })).body.photo, first.body.photo);
  const second = await put(picture);
  assert.notEqual(second.body.photo, first.body.photo);
  assert.equal((await fetch(base + first.body.photo)).status, 404);
  for (const bad of ['https://evil.example/x.jpg', `data:image/jpeg;base64,${Buffer.from('<script>').toString('base64')}`]) assert.equal((await put(bad)).status, 400);
  assert.equal((await call('/owner/profile/photo', { method: 'PUT', json: { photo: '' } })).status, 401);
  assert.equal((await put('')).body.photo, '');
  assert.equal((await fetch(base + second.body.photo)).status, 404);
  assert.equal((await put(picture)).status, 200);
  const { photo } = (await call('/owner/profile', { token })).body;
  assert.equal((await call('/owner/profile', { token, method: 'DELETE' })).status, 204);
  assert.equal((await fetch(base + photo)).status, 404);
});

test('owner routes need an owner token', async () => {
  assert.equal((await call('/owner/walls')).status, 401);
  assert.equal((await call('/owner/walls', { token: await startSession('507f1f77bcf86cd799439011', 'staff') })).status, 401);
});

test('a wall gets a unique lead ID, a tracking step and a notification', async () => {
  const token = await signIn('9000000003');
  const { status, body } = await submit(token, wall());
  assert.equal(status, 201);
  assert.match(body.leadId, /^MW-\d{4,}$/);
  assert.equal(body.contact.mobile, '9000000003');
  assert.equal(body.timeline[0].state, 'current');
  assert.equal(body.media.length, 3);
  assert.equal((await fetch(base + body.cover)).status, 200);
  assert.equal((await call('/owner/profile', { token })).body.name, 'Ramesh Sharma');
  const inbox = await call('/owner/notifications', { token });
  assert.equal(inbox.body.unread, 1);
  assert.equal((await call('/owner/notifications/read', { token, method: 'POST' })).status, 204);
  assert.equal((await call('/owner/notifications', { token })).body.unread, 0);
});

test('retrying or double-tapping submit creates one lead', async () => {
  const token = await signIn('9000000004');
  const data = wall();
  const results = await Promise.all([submit(token, data), submit(token, data)]);
  const again = await submit(token, data);
  assert.equal(new Set([...results, again].map((r) => r.body.leadId)).size, 1);
  assert.equal((await call('/owner/walls', { token })).body.length, 1);
});

test('parallel owners never share a lead ID', async () => {
  const token = await signIn('9000000005');
  const all = await Promise.all(Array.from({ length: 6 }, (_, i) => submit(token, wall({ lengthFt: 41 + i }))));
  assert.equal(new Set(all.map((r) => r.body.leadId)).size, 6);
});

test('bad details and disguised files are refused by field', async () => {
  const token = await signIn('9000000006');
  const invalid = await submit(token, wall({ pincode: '12', areaSqFt: '9999', location: { lat: '200', lng: '75' } }));
  assert.equal(invalid.status, 400);
  assert.ok(invalid.body.error.fields.pincode);
  assert.ok(invalid.body.error.fields['location.lat']);
  const fake = await submit(token, wall(), { front: Buffer.from('<script>alert(1)</script>'), road: JPG });
  assert.equal(fake.status, 400);
  assert.deepEqual(Object.keys(fake.body.error.fields).sort(), ['front', 'side']);
  assert.equal((await call('/owner/walls', { token })).body.length, 0);
});

test('an owner cannot see another owner\'s wall', async () => {
  const mine = await signIn('9000000007');
  const other = await signIn('9000000008');
  const { body } = await submit(mine, wall());
  assert.equal((await call(`/owner/walls/${body.leadId}`, { token: other })).status, 404);
  assert.equal((await call('/owner/walls', { token: other })).body.length, 0);
});

test('duplicates are flagged for staff but hidden from the owner', async () => {
  const token = await signIn('9000000009');
  const first = await submit(token, wall());
  const second = await submit(token, wall());
  assert.equal(second.status, 201);
  assert.equal((await Lead.findOne({ leadId: second.body.leadId })).duplicateOf, first.body.leadId);
  assert.ok(!('duplicateOf' in second.body));
});

test('status follows the lifecycle and feeds the overview', async () => {
  const token = await signIn('9000000010');
  const { body } = await submit(token, wall({ rentAmount: '60000', rentPeriod: 'YEARLY' }));
  await assert.rejects(changeLeadStatus(body.leadId, 'APPROVED', { by: 't' }), /cannot move/);
  await assert.rejects(changeLeadStatus(body.leadId, 'REJECTED', { by: 't' }), /reason/);
  for (const s of ['CONTACTED', 'SITE_VISIT_PENDING', 'UNDER_VERIFICATION', 'APPROVED']) await changeLeadStatus(body.leadId, s, { by: 't' });
  const summary = await call('/owner/walls/summary', { token });
  assert.deepEqual(summary.body, { total: 1, underReview: 0, approved: 1, rejected: 0, estimatedMonthlyRent: 5000 });
  const view = await call(`/owner/walls/${body.leadId}`, { token });
  assert.equal(view.body.timeline.filter((s) => s.state === 'done').length, 4);
});

test('the public sees only listed walls and never the owner', async () => {
  const token = await signIn('9000000011');
  const { body } = await submit(token, wall());
  assert.equal((await call(`/public/walls/${body.leadId}`)).status, 404);
  for (const s of ['CONTACTED', 'SITE_VISIT_PENDING', 'UNDER_VERIFICATION', 'APPROVED', 'AGREEMENT_PENDING', 'AVAILABLE']) await changeLeadStatus(body.leadId, s, { by: 't' });
  const listed = await call('/public/walls?list=available');
  assert.deepEqual(listed.body.map((w) => w.wallId), [body.leadId]);
  assert.doesNotMatch(JSON.stringify(listed.body), /Ramesh|9000000011|9876500000|Vijay Nagar|452010|22\.75|5000/);
  assert.equal((await call('/public/walls?list=booked')).body.length, 0);
  await changeLeadStatus(body.leadId, 'BOOKED', { by: 't' });
  assert.equal((await call('/public/walls?list=available')).body.length, 0);
  assert.equal((await call('/public/walls?list=booked')).body[0].available, false);
});

test('enquiries are checked and numbered', async () => {
  const send = (json) => call('/public/enquiries', { method: 'POST', json });
  const good = { type: 'ADVERTISER', name: 'Asha', mobile: '9811111111', message: 'Need two walls in Jaipur' };
  assert.match((await send(good)).body.enquiryId, /^ENQ-\d+$/);
  assert.ok((await send({ ...good, mobile: '12' })).body.error.fields.mobile);
  assert.equal((await send({ ...good, wallId: 'MW-999999' })).status, 400);
});
