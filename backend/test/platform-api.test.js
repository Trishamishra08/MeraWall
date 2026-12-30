/** The full business flow over HTTP: owner, field executive, branch manager, admin, super admin, advertiser. */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { WEBSITE_CONTENT } from '@merawall/shared';
import { MONGO_BINARY } from '../scripts/mongo-version.js';

const uploads = fs.mkdtempSync(path.join(os.tmpdir(), 'merawall-test-'));
Object.assign(process.env, { NODE_ENV: 'test', JWT_SECRET: 'test-secret-'.repeat(4), UPLOAD_DIR: uploads, OTP_DRIVER: 'console', STORAGE_DRIVER: 'local' });
const { createApp } = await import('../src/app.js');
const { connectDb, disconnectDb } = await import('../src/config/db.js');
const { platformStore: store } = await import('../src/modules/platform/platform.js');
const { startSession } = await import('../src/core/tokens.js');

let mongo, server, base;
const T = {}; // tokens by person
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(60, 1)]);
const PHOTO = `data:image/jpeg;base64,${JPG.toString('base64')}`;

const areaOf = new Map(); // The panel a staff token belongs to.
/** '/admin/...' goes to the panel of whoever asks, unless `exact`. */
async function call(path, { token, method, json, form, exact } = {}) {
  const url = exact ? path : path.replace(/^\/admin(?=\/)/, `/${areaOf.get(token) ?? 'admin'}`);
  const res = await fetch(`${base}/api/v1${url}`, {
    method: method ?? (json || form ? 'POST' : 'GET'),
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(json && { 'Content-Type': 'application/json' }) },
    body: form ?? (json && JSON.stringify(json)),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}
const ok = async (...args) => {
  const res = await call(...args);
  assert.ok(res.status < 300, `${args[0]} -> ${res.status} ${JSON.stringify(res.body)}`);
  return res.body;
};
async function signIn(area, mobile) {
  const { devOtp } = await ok(`/${area}/auth/otp/request`, { json: { mobile } });
  return (await ok(`/${area}/auth/otp/verify`, { json: { mobile, otp: devOtp } })).token;
}
const PASSWORD = 'password-1';
async function staffSignIn(area, email, password = PASSWORD) {
  const { token } = await ok(`/${area}/auth/login`, { json: { email, password } });
  areaOf.set(token, area);
  return token;
}
async function register(token, over = {}) {
  const form = new FormData();
  form.append('data', JSON.stringify({
    clientRef: randomUUID(), ownerName: 'Suresh Meena', whatsapp: '9876500000', address: '12 Tonk Road', city: 'Jaipur', district: 'Jaipur', state: 'Rajasthan', pincode: '302015',
    wallType: 'HOUSE', adMedium: 'BANNER', ownership: 'OWN', facing: 'MAIN_ROAD', lengthFt: 40, heightFt: 15, areaSqFt: 600, rentAmount: 5000, rentPeriod: 'MONTHLY',
    location: { lat: 26.9, lng: 75.8 }, ...over,
  }));
  for (const slot of ['front', 'road', 'side']) form.append(slot, new Blob([JPG], { type: 'image/jpeg' }), `${slot}.jpg`);
  return (await ok('/owner/walls', { token, form })).leadId;
}
const day = (n = 0) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const visit = { photosOk: true, locationOk: true, ownershipOk: true, lengthFt: 40, heightFt: 15, note: 'Owner showed the papers', location: { lat: 26.9001, lng: 75.8 }, photos: [PHOTO] };
const agreement = { rentPerMonth: 5200, startDate: day(), months: 12 };

/** Takes a new wall all the way to Available. */
async function makeAvailable(over) {
  const id = await register(T.owner, over);
  await ok(`/admin/leads/${id}/assign`, { token: T.manager, json: { staffId: T.fieldId } });
  const move = (token, json) => ok(`/admin/leads/${id}/status`, { token, json });
  await move(T.field, { status: 'CONTACTED' });
  await move(T.field, { status: 'SITE_VISIT_PENDING', visitAt: day(1) });
  await ok(`/admin/leads/${id}/visit`, { token: T.field, json: visit });
  await move(T.manager, { status: 'APPROVED' });
  await move(T.manager, { status: 'AGREEMENT_PENDING' });
  await move(T.manager, { status: 'AVAILABLE', agreement });
  return id;
}

before(async () => {
  mongo = await MongoMemoryServer.create({ binary: MONGO_BINARY });
  await connectDb(mongo.getUri('test'));
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;

  await store.insert('staff', { staffId: 'ST-1', name: 'Super', email: 'super@example.com', passwordHash: await store.hashPassword(PASSWORD), role: 'SUPER_ADMIN' });
  T.super = await staffSignIn('super-admin', 'super@example.com');
  const branch = (json) => ok('/super-admin/branches', { token: T.super, json });
  T.jaipur = (await branch({ name: 'Jaipur', city: 'Jaipur', districts: ['Jaipur'] })).branchId;
  T.indore = (await branch({ name: 'Indore', city: 'Indore', districts: ['Indore'] })).branchId;
  const add = (json) => ok('/super-admin/staff', { token: T.super, json: { password: PASSWORD, ...json } });
  await add({ name: 'Asha Admin', email: 'admin@example.com', role: 'ADMIN' });
  await add({ name: 'Mohan Manager', email: 'manager@example.com', role: 'BRANCH_MANAGER', branchId: T.jaipur });
  T.fieldId = (await add({ name: 'Farhan Field', email: 'field@example.com', role: 'FIELD_EXECUTIVE', branchId: T.jaipur })).staffId;
  await add({ name: 'Indore Manager', email: 'indore@example.com', role: 'BRANCH_MANAGER', branchId: T.indore });
  T.indoreFieldId = (await add({ name: 'Indore Field', email: 'indore.field@example.com', role: 'FIELD_EXECUTIVE', branchId: T.indore })).staffId;
  for (const [key, area] of Object.entries({ admin: 'admin', manager: 'branch-manager', field: 'field-executive', indore: 'branch-manager' })) T[key] = await staffSignIn(area, `${key}@example.com`);
  T.owner = await signIn('owner', '9100000001');
  for (const [key, mobile, company] of [['brand', '9200000001', 'Chai Point'], ['rival', '9200000002', 'Rival Foods']]) {
    T[key] = await signIn('advertiser', mobile);
    await ok('/advertiser/profile', { token: T[key], method: 'PUT', json: { name: 'Neha', company, whatsapp: mobile, city: 'Jaipur' } });
  }
});
after(async () => {
  server?.close();
  await disconnectDb();
  await mongo?.stop();
  fs.rmSync(uploads, { recursive: true, force: true });
});

test('sign-in: each panel accepts only its own staff', async () => {
  const login = (area, email, password = PASSWORD) => call(`/${area}/auth/login`, { json: { email, password } });
  const [unknown, wrong] = [await login('admin', 'nobody@example.com'), await login('admin', 'admin@example.com', 'wrong-password')];
  assert.deepEqual([unknown.status, wrong.status], [400, 400]);
  assert.deepEqual(unknown.body, wrong.body); // does not tell which emails exist
  // Neither the password nor the token of one role opens the panel of another.
  const own = { super: 'super-admin', admin: 'admin', manager: 'branch-manager', field: 'field-executive' };
  for (const [key, home] of Object.entries(own)) {
    for (const area of Object.values(own)) {
      const signedIn = await login(area, `${key}@example.com`);
      assert.equal(signedIn.status, area === home ? 200 : 403, `${key} on ${area}`);
      if (area !== home) assert.match(signedIn.body.error.message, /belongs to the .+ Panel/);
      assert.equal((await call(`/${area}/leads`, { token: T[key], exact: true })).status, area === home ? 200 : 401, `${key} on ${area}`);
    }
  }
  assert.equal((await login('admin', ' ADMIN@Example.com ')).status, 200);
  assert.equal((await login('admin', { $ne: '' })).status, 400);
  assert.equal((await call('/admin/auth/otp/request', { json: { mobile: '9000000002' } })).status, 401); // no OTP for staff any more
  assert.equal((await call('/super-admin/leads', { token: T.admin })).status, 401);
  assert.equal((await call('/admin/leads', { token: T.owner })).status, 401);
  assert.equal((await call('/admin/leads', { token: T.brand })).status, 401);
  assert.equal((await call('/advertiser/bookings', { token: T.owner })).status, 401);
  assert.equal((await call('/admin/leads')).status, 401);
});

test('a new lead reaches the right branch, alerts staff, and stays inside the branch', async () => {
  const id = await register(T.owner);
  const lead = await ok(`/admin/leads/${id}`, { token: T.manager });
  assert.equal(lead.branch.name, 'Jaipur');
  assert.equal(lead.contact.mobile, '9100000001');
  assert.ok((await ok('/admin/notifications', { token: T.manager })).items.some((n) => n.link === `/leads/${id}`));
  assert.equal((await call(`/admin/leads/${id}`, { token: T.indore })).status, 404);
  assert.equal((await call(`/admin/leads/${id}/remarks`, { token: T.indore, json: { text: 'hello' } })).status, 404);
  assert.equal((await call(`/admin/leads/${id}`, { token: T.field })).status, 404); // not assigned yet
  assert.equal((await call(`/admin/leads/${id}/assign`, { token: T.manager, json: { staffId: T.indoreFieldId } })).status, 400);
  await ok(`/admin/leads/${id}/assign`, { token: T.manager, json: { staffId: T.fieldId } });
  assert.deepEqual((await ok('/admin/leads', { token: T.field })).map((l) => l.leadId), [id]);
});

test('a new lead rings until one person accepts it', async () => {
  const id = await register(T.owner, { lengthFt: 43 });
  const rings = async (token) => (await ok('/admin/leads/incoming', { token })).some((l) => l.leadId === id);
  const accept = (token, lead = id) => call(`/admin/leads/${lead}/accept`, { token, method: 'POST' });
  assert.deepEqual([await rings(T.admin), await rings(T.manager), await rings(T.indore)], [true, true, false]);
  assert.equal((await call('/admin/leads/incoming', { token: T.field })).status, 403);
  assert.deepEqual([(await accept(T.field)).status, (await accept(T.indore)).status], [403, 404]);
  assert.equal(await rings(T.admin), true);

  const both = await Promise.all([accept(T.admin), accept(T.manager)]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  const lead = both.find((r) => r.status === 200).body;
  assert.deepEqual([lead.status, lead.awaitingAccept], ['NEW', false]);
  assert.match(both.find((r) => r.status === 409).body.error.message, new RegExp(lead.accepted.by));
  assert.deepEqual([await rings(T.admin), await rings(T.manager)], [false, false]);
  assert.ok(!('accepted' in await ok(`/owner/walls/${id}`, { token: T.owner })));

  // Rejecting or contacting it also answers the ring.
  const other = await register(T.owner, { lengthFt: 44 });
  await ok(`/admin/leads/${other}/status`, { token: T.admin, json: { status: 'REJECTED', reason: 'Not a wall' } });
  assert.ok(!(await ok('/admin/leads/incoming', { token: T.admin })).some((l) => l.leadId === other));
  assert.equal((await accept(T.admin, other)).status, 409);
});

test('roles: a field executive verifies but cannot approve, edit or manage', async () => {
  const id = await register(T.owner, { lengthFt: 41 });
  await ok(`/admin/leads/${id}/assign`, { token: T.admin, json: { staffId: T.fieldId } });
  const move = (token, json) => call(`/admin/leads/${id}/status`, { token, json });
  assert.equal((await move(T.field, { status: 'REJECTED', reason: 'No' })).status, 403);
  assert.equal((await move(T.field, { status: 'APPROVED' })).status, 403);
  assert.equal((await move(T.manager, { status: 'APPROVED' })).status, 409); // steps cannot be skipped
  assert.equal((await move(T.field, { status: 'CONTACTED' })).status, 200);
  assert.equal((await move(T.field, { status: 'SITE_VISIT_PENDING' })).status, 400); // needs a date
  assert.equal((await move(T.field, { status: 'SITE_VISIT_PENDING', visitAt: day(1) })).status, 200);
  assert.equal((await move(T.manager, { status: 'UNDER_VERIFICATION' })).status, 400); // needs the report
  assert.ok((await call(`/admin/leads/${id}/visit`, { token: T.field, json: { ...visit, photos: [] } })).body.error.fields.photos);
  const fake = `data:image/jpeg;base64,${Buffer.from('<script>alert(1)</script>').toString('base64')}`;
  assert.equal((await call(`/admin/leads/${id}/visit`, { token: T.field, json: { ...visit, photos: [fake] } })).status, 400);
  const done = await ok(`/admin/leads/${id}/visit`, { token: T.field, json: visit });
  assert.equal(done.status, 'UNDER_VERIFICATION');
  assert.ok(done.visit.distanceM > 5 && done.visit.distanceM < 20);
  assert.equal((await fetch(base + done.visit.photos[0])).status, 200);
  assert.equal((await move(T.manager, { status: 'REJECTED' })).status, 400); // needs a reason
  assert.equal((await move(T.manager, { status: 'REJECTED', reason: 'Wall is behind a tree' })).body.rejectionReason, 'Wall is behind a tree');
  for (const [path, json] of [['/staff'], ['/payments'], ['/reports'], ['/activity'], ['/content'], ['/owners'], ['/advertisers'], ['/branches'], ['/enquiries'], ['/staff', {}], ['/branches', {}]]) {
    assert.equal((await call(`/admin${path}`, { token: T.field, json })).status, 403, path);
  }
  for (const path of ['/staff', '/payments', '/content', '/advertisers', '/activity']) assert.equal((await call(`/admin${path}`, { token: T.manager })).status, 403, path);
  assert.equal((await call('/admin/settings', { token: T.admin, method: 'PUT', json: {} })).status, 403);
  assert.equal((await call('/admin/branches', { token: T.admin, json: { name: 'X1', city: 'Ajmer', districts: ['Ajmer'] } })).status, 403);
});

test('staff: an Admin cannot create an Admin; switching off works at once and frees leads', async () => {
  assert.equal((await call('/admin/staff', { token: T.admin, json: { name: 'Sneaky', email: 'temp@example.com', password: PASSWORD, role: 'ADMIN' } })).status, 403);
  assert.equal((await call('/admin/staff', { token: T.admin, json: { name: 'No Branch', email: 'temp@example.com', password: PASSWORD, role: 'FIELD_EXECUTIVE' } })).status, 400);
  const add = { name: 'Temp Field', email: 'temp@example.com', password: PASSWORD, role: 'FIELD_EXECUTIVE', branchId: T.jaipur };
  const { staffId } = await ok('/admin/staff', { token: T.admin, json: add });
  assert.equal((await call('/admin/staff', { token: T.admin, json: add })).status, 409);
  assert.ok((await call('/admin/staff', { token: T.admin, json: { ...add, email: 'other@example.com', password: 'short' } })).body.error.fields.password);
  assert.ok((await call('/admin/staff', { token: T.admin, json: { ...add, email: 'other@example.com', password: '' } })).body.error.fields.password);
  const token = await staffSignIn('field-executive', 'temp@example.com');
  const id = await register(T.owner, { lengthFt: 42 });
  await ok(`/admin/leads/${id}/assign`, { token: T.manager, json: { staffId } });
  assert.equal((await call('/admin/leads', { token })).status, 200);
  await ok(`/admin/staff/${staffId}`, { token: T.admin, method: 'PUT', json: { ...add, active: false } });
  assert.equal((await call('/admin/leads', { token })).status, 401);
  assert.equal((await ok(`/admin/leads/${id}`, { token: T.manager })).assignedTo, null);
  const me = (await ok('/super-admin/staff', { token: T.super })).find((s) => s.role === 'SUPER_ADMIN');
  assert.equal((await call(`/super-admin/staff/${me.staffId}`, { token: T.super, method: 'PUT', json: { name: 'Super', email: 'super@example.com', role: 'SUPER_ADMIN', active: false } })).status, 409);
  assert.equal((await call(`/admin/staff/${me.staffId}`, { token: T.admin, method: 'PUT', json: add })).status, 403);
});

test('booking: request, price, accept, pay, post, complete; the owner and the website follow', async () => {
  const id = await makeAvailable({ lengthFt: 50, areaSqFt: 700 });
  const publicList = async (list) => (await ok(`/public/walls?list=${list}`)).some((w) => w.wallId === id);
  assert.equal(await publicList('available'), true);
  const listed = await ok(`/advertiser/walls/${id}`, { token: T.brand });
  assert.doesNotMatch(JSON.stringify(listed), /Suresh|9100000001|9876500000|Tonk|302015|26\.9|5000|5200/);

  const request = { wallId: id, adMedium: 'BANNER', startDate: day(5), months: 3, message: 'Festival campaign' };
  assert.equal((await call('/advertiser/bookings', { token: T.brand, json: { ...request, adMedium: 'PAINTING' } })).status, 400);
  assert.equal((await call('/advertiser/bookings', { token: T.brand, json: { ...request, startDate: '2020-01-01' } })).status, 400);
  const { bookingId } = await ok('/advertiser/bookings', { token: T.brand, json: request });
  assert.equal((await call('/advertiser/bookings', { token: T.brand, json: request })).status, 409);
  const rival = await ok('/advertiser/bookings', { token: T.rival, json: request });
  assert.equal((await call(`/advertiser/bookings/${bookingId}`, { token: T.rival })).status, 404);
  assert.equal((await call(`/admin/bookings/${bookingId}`, { token: T.indore })).status, 404);
  assert.equal((await call(`/advertiser/bookings/${bookingId}/accept`, { token: T.brand, json: {} })).status, 409); // no price yet

  const quote = { pricePerMonth: 7000, startDate: day(5), months: 3, note: 'Includes printing' };
  assert.equal((await call(`/admin/bookings/${bookingId}/quote`, { token: T.field, json: quote })).status, 403);
  await ok(`/admin/bookings/${bookingId}/quote`, { token: T.manager, json: quote });
  await ok(`/admin/bookings/${rival.bookingId}/quote`, { token: T.manager, json: quote });

  // Both accept at the same moment: exactly one may win the wall.
  const both = await Promise.all([[bookingId, T.brand], [rival.bookingId, T.rival]].map(([b, token]) => call(`/advertiser/bookings/${b}/accept`, { token, json: {} })));
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  const won = both[0].status === 200;
  const [winner, token, loser, loserToken] = won ? [bookingId, T.brand, rival.bookingId, T.rival] : [rival.bookingId, T.rival, bookingId, T.brand];
  assert.equal((await ok(`/advertiser/bookings/${loser}`, { token: loserToken })).status, 'DECLINED');
  const confirmed = await ok(`/advertiser/bookings/${winner}`, { token });
  assert.equal(confirmed.status, 'CONFIRMED');
  assert.equal(confirmed.invoice.amount, 21000);
  assert.equal(await publicList('available'), false);
  assert.equal(await publicList('booked'), true);
  assert.equal((await call(`/admin/leads/${id}/status`, { token: T.admin, json: { status: 'AVAILABLE' } })).status, 409); // only the booking frees it

  assert.equal((await call(`/admin/bookings/${winner}/post`, { token: T.field, json: { photo: PHOTO } })).status, 409); // not paid
  const fieldView = await ok(`/admin/bookings/${winner}`, { token: T.field });
  assert.equal(fieldView.total, null);
  assert.equal(fieldView.advertiser.mobile, undefined);
  await ok(`/admin/invoices/${confirmed.invoice.invoiceId}/paid`, { token: T.admin, json: { reference: 'UPI 1' } });
  assert.equal((await call(`/admin/invoices/${confirmed.invoice.invoiceId}/paid`, { token: T.admin, json: {} })).status, 409);
  await ok(`/admin/bookings/${winner}/post`, { token: T.field, json: { photo: PHOTO } });
  const live = await ok(`/advertiser/bookings/${winner}`, { token });
  assert.equal(live.status, 'ACTIVE');
  assert.equal((await fetch(base + live.proof)).status, 200);

  const owed = (await ok('/owner/payments', { token: T.owner })).items.find((p) => p.leadId === id);
  assert.equal(owed.amount, 5200); // agreed rent, not the expected 5000 and not the advertiser's 7000
  await ok(`/admin/payments/${owed.id}/paid`, { token: T.admin, json: { reference: 'NEFT 9' } });
  assert.equal((await ok('/owner/payments', { token: T.owner })).items.find((p) => p.leadId === id).status, 'PAID');
  const month = day().slice(0, 7);
  assert.equal((await call('/admin/payments', { token: T.admin, json: { leadId: id, month, amount: 5200 } })).status, 409);

  await ok(`/admin/bookings/${winner}/complete`, { token: T.manager, json: {} });
  assert.equal(await publicList('available'), true);
});

test('cancelling a paid booking frees the wall and marks a refund', async () => {
  const id = await makeAvailable({ lengthFt: 51, areaSqFt: 700 });
  const booking = { wallId: id, name: 'Walk In', company: 'Walkin Traders', mobile: '9200000009', adMedium: 'BANNER', startDate: day(), months: 2, pricePerMonth: 6000 };
  const made = await ok('/admin/bookings', { token: T.manager, json: booking });
  assert.equal(made.status, 'CONFIRMED');
  assert.equal((await call('/admin/bookings', { token: T.manager, json: booking })).status, 400);
  await ok(`/admin/invoices/${made.invoice.invoiceId}/paid`, { token: T.admin, json: {} });
  const cancelled = await ok(`/admin/bookings/${made.bookingId}/cancel`, { token: T.manager, json: { reason: 'Client changed plans' } });
  assert.equal(cancelled.invoice.status, 'REFUND_DUE');
  assert.equal((await ok(`/admin/leads/${id}`, { token: T.manager })).status, 'AVAILABLE');
  // The office created this account; the advertiser can sign in with the same number and see it.
  const walkIn = await signIn('advertiser', '9200000009');
  assert.equal((await ok('/advertiser/bookings', { token: walkIn })).length, 1);
});

test('unpublished walls vanish from the website and the Advertiser App', async () => {
  const id = await makeAvailable({ lengthFt: 52, areaSqFt: 700 });
  await ok(`/admin/leads/${id}/publish`, { token: T.manager, json: { published: false } });
  assert.equal((await call(`/public/walls/${id}`)).status, 404);
  assert.equal((await ok('/public/walls')).some((w) => w.wallId === id), false);
  assert.equal((await call(`/advertiser/walls/${id}`, { token: T.brand })).status, 404);
  assert.equal((await call('/advertiser/bookings', { token: T.brand, json: { wallId: id, adMedium: 'BANNER', startDate: day(2), months: 1 } })).status, 409);
});

test('content and settings: edits go live, bad pictures and closed registration are refused', async () => {
  const content = { ...WEBSITE_CONTENT, support: { phone: '9811111111', whatsapp: '9811111111' }, banner: { ...WEBSITE_CONTENT.banner, image: PHOTO } };
  const saved = await ok('/admin/content', { token: T.admin, method: 'PUT', json: content });
  assert.match(saved.banner.image, /^\/media\//);
  assert.equal((await ok('/admin/content', { token: T.admin, method: 'PUT', json: saved })).banner.image, saved.banner.image);
  // Website pictures: one place at a time, kept when saved again, and back to the built-in one.
  const site = await ok('/admin/content', { token: T.admin, method: 'PUT', json: { ...saved, pictures: { ...saved.pictures, about: PHOTO } } });
  assert.match(site.pictures.about, /^\/media\//);
  assert.equal(site.pictures.news, '');
  assert.equal(site.banner.image, saved.banner.image);
  assert.equal((await ok('/content/website')).pictures.about, site.pictures.about);
  assert.equal((await fetch(base + site.pictures.about)).status, 200);
  assert.equal((await ok('/admin/content', { token: T.admin, method: 'PUT', json: site })).pictures.about, site.pictures.about);
  const notPhoto = `data:image/jpeg;base64,${Buffer.from('<script>alert(1)</script>').toString('base64')}`;
  for (const about of ['https://evil.example/x.png', notPhoto]) assert.equal((await call('/admin/content', { token: T.admin, method: 'PUT', json: { ...site, pictures: { about } } })).status, 400);
  assert.equal((await call('/admin/content', { token: T.manager, method: 'PUT', json: site })).status, 403);
  assert.equal((await ok('/admin/content', { token: T.admin, method: 'PUT', json: { ...site, pictures: { ...site.pictures, about: '' } } })).pictures.about, '');
  assert.equal((await ok('/content/website')).support.phone, '9811111111');
  assert.equal((await ok('/content/owner-app')).support.phone, '9811111111');
  assert.equal((await call('/admin/content', { token: T.admin, method: 'PUT', json: { ...content, logo: 'https://evil.example/x.png' } })).status, 400);
  const settings = { markupPercent: 40, minBookingMonths: 2, paymentBeforePosting: true, registrationOpen: false, bookingOpen: true };
  await ok('/super-admin/settings', { token: T.super, method: 'PUT', json: settings });
  await assert.rejects(register(T.owner, { lengthFt: 60 }), /paused/);
  await ok('/super-admin/settings', { token: T.super, method: 'PUT', json: { ...settings, registrationOpen: true } });
});

test('texts, fonts and policies: the public sees the changes, never a hidden policy', async () => {
  const put = (json) => call('/admin/content', { token: T.admin, method: 'PUT', json });
  const now = await ok('/admin/content', { token: T.admin });
  assert.equal(now.policies.length, 3);
  assert.deepEqual((await ok('/content/website')).policies, []);
  const [privacy, ...rest] = now.policies;
  const next = await ok('/admin/content', { token: T.admin, method: 'PUT', json: {
    ...now, texts: { ...now.texts, 'w.slide2.line1': 'We Check', 'o.banner.line1': 'Rent Your Wall', 'a.slide1.label': '' },
    fonts: { ...now.fonts, website: { heading: 'playfair', body: '' } }, policies: [{ ...privacy, published: true }, ...rest],
  } });
  assert.equal(next.texts['a.slide1.label'], WEBSITE_CONTENT.texts['a.slide1.label']);
  const [web, owner, brand] = await Promise.all(['website', 'owner-app', 'advertiser-app'].map((app) => ok(`/content/${app}`)));
  assert.equal(web.texts['w.slide2.line1'], 'We Check');
  assert.equal(web.texts['o.banner.line1'], undefined);
  assert.equal(owner.texts['o.banner.line1'], 'Rent Your Wall');
  assert.equal(web.fonts.heading, 'playfair');
  assert.equal(brand.fonts.heading, '');
  assert.deepEqual(web.policies.map((p) => p.id), ['privacy']);
  assert.deepEqual(owner.policies, [{ id: 'privacy', title: privacy.title }]);
  assert.doesNotMatch(JSON.stringify([web, owner, brand]), /After you accept the price/);
  const bad = [{ fonts: { website: { heading: 'comic', body: '' } } }, { texts: { ...now.texts, 'o.banner.line1': 'x'.repeat(19) } }, { policies: [privacy, privacy] }, { policies: [{ ...privacy, id: '../x' }] }];
  for (const part of bad) assert.equal((await put({ ...now, ...part })).status, 400, Object.keys(part)[0]);
});

test('reports, dashboard, activity and enquiries', async () => {
  const report = await ok('/admin/reports', { token: T.manager });
  assert.equal(report.city[0].name, 'Jaipur');
  assert.equal(report.city[0].total, report.total);
  assert.equal((await ok('/admin/reports?from=2020-01-01&to=2020-01-02', { token: T.manager })).total, 0);
  assert.equal((await ok('/admin/reports', { token: T.indore })).total, 0);
  const dash = await ok('/super-admin/dashboard', { token: T.super });
  assert.equal(dash.counts.total, report.total);
  assert.equal((await ok('/admin/dashboard', { token: T.field })).money, null);
  assert.ok((await ok('/admin/activity', { token: T.admin })).some((a) => a.action === 'Posted advertisement'));
  const { enquiryId } = await ok('/public/enquiries', { json: { type: 'CONTACT', name: 'Asha', mobile: '9811111111', message: 'Hello there' } });
  assert.equal((await ok('/admin/enquiries', { token: T.manager })).length, 0);
  const list = await ok(`/admin/enquiries/${enquiryId}`, { token: T.admin, json: { status: 'CONTACTED', note: 'Called' } });
  assert.equal(list[0].status, 'CONTACTED');
});

test('wall list: pages, filters, search and cities', async () => {
  const ids = [];
  for (let n = 0; n < 3; n += 1) ids.push(await makeAvailable({ lengthFt: 90 + n, areaSqFt: 1000 + n, facing: 'HIGHWAY', wallType: 'SHOP', adMedium: 'PAINTING' }));
  const list = (query) => ok(`/advertiser/walls?${query}`, { token: T.brand });
  const whole = await ok('/advertiser/walls', { token: T.brand });
  assert.ok(Array.isArray(whole)); // the web app still gets the plain list

  const seen = [];
  for (let page = 1, more = true; more; page += 1) {
    const res = await list(`page=${page}&limit=2`);
    assert.equal(res.total, whole.length);
    seen.push(...res.items.map((w) => w.wallId));
    more = res.hasMore;
  }
  assert.deepEqual(seen, whole.map((w) => w.wallId)); // nothing twice, nothing missing

  const found = async (query) => (await list(`page=1&${query}`)).items.map((w) => w.wallId);
  assert.deepEqual(await found('minArea=1000&maxArea=1001'), [ids[1], ids[0]]);
  assert.deepEqual(await found('minArea=1000&adMedium=PAINTING&facing=HIGHWAY&wallType=SHOP&city=Jaipur'), [...ids].reverse());
  assert.deepEqual(await found('minArea=1000&adMedium=BANNER'), []);
  assert.deepEqual(await found(`q=${ids[0].toLowerCase()}%20shop%20raj`), [ids[0]]);
  assert.deepEqual(await found('q=.*'), []); // searched as text, not as a pattern
  await ok(`/advertiser/walls/${ids[2]}/save`, { token: T.brand, json: { saved: true } });
  assert.deepEqual(await found('saved=true'), [ids[2]]);
  for (const bad of ['page=0', 'page=x', 'page=1&limit=500', 'page=1&facing=MOON', 'page=1&city[$ne]=x&city=a&city=b']) assert.equal((await call(`/advertiser/walls?${bad}`, { token: T.brand })).status, 400, bad);
  assert.deepEqual(await ok('/advertiser/cities', { token: T.brand }), [{ city: 'Jaipur', walls: whole.length }]);
});

test('lead list for staff: search, filters, dates and pages stay inside the branch', async () => {
  const id = await register(T.owner, { city: 'Sanganer', ownerName: 'Lakshmi Devi', lengthFt: 65 });
  const twin = await register(T.owner, { city: 'Sanganer', ownerName: 'Lakshmi Devi', lengthFt: 65 });
  const list = (query, token = T.manager) => ok(`/admin/leads?page=1&${query}`, { token });
  const ids = async (...args) => (await list(...args)).items.map((l) => l.leadId);
  assert.deepEqual(await ids('q=lakshmi%20sanganer'), [twin, id]);
  assert.deepEqual(await ids('city=Sanganer&status=NEW,CONTACTED&assignedTo=none'), [twin, id]);
  assert.deepEqual(await ids('city=Sanganer&duplicate=true'), [twin]);
  assert.deepEqual(await ids('city=Sanganer&status=AVAILABLE'), []);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  assert.equal((await list(`city=Sanganer&from=${today}&to=${today}`)).total, 2);
  assert.equal((await list('city=Sanganer&to=2020-01-01')).total, 0);
  const first = await list('city=Sanganer&limit=1');
  assert.deepEqual([first.items.length, first.total, first.hasMore], [1, 2, true]);
  assert.equal((await list('')).total, (await ok('/admin/leads', { token: T.manager })).length);
  // Another branch cannot reach these walls, whatever it asks for.
  assert.equal((await list(`city=Sanganer&branchId=${T.jaipur}`, T.indore)).total, 0);
  assert.equal((await list(`assignedTo=none&city=Sanganer`, T.field)).total, 0);
  for (const bad of ['status=DONE', 'from=yesterday', 'limit=1000']) assert.equal((await call(`/admin/leads?page=1&${bad}`, { token: T.manager })).status, 400, bad);
});

test('an advertiser deletes the account: refused while a booking runs, then personal details are gone', async () => {
  const mobile = '9200000031';
  const token = await signIn('advertiser', mobile);
  await ok('/advertiser/profile', { token, method: 'PUT', json: { name: 'Leaving Person', company: 'Leaving Traders', whatsapp: mobile, city: 'Jaipur' } });
  const [first, second] = [await makeAvailable({ lengthFt: 71 }), await makeAvailable({ lengthFt: 72 })];
  const ask = (wallId) => ok('/advertiser/bookings', { token, json: { wallId, adMedium: 'BANNER', startDate: day(3), months: 2, message: 'Call me at home' } });
  const [running, open] = [await ask(first), await ask(second)];
  await ok(`/admin/bookings/${running.bookingId}/quote`, { token: T.manager, json: { pricePerMonth: 7000, startDate: day(3), months: 2 } });
  const { invoice } = await ok(`/advertiser/bookings/${running.bookingId}/accept`, { token, json: {} });
  const remove = () => call('/advertiser/profile', { token, method: 'DELETE' });
  assert.equal((await remove()).status, 409); // confirmed booking
  assert.equal((await ok(`/advertiser/bookings/${open.bookingId}`, { token })).status, 'REQUESTED'); // a refusal changes nothing
  await ok(`/admin/invoices/${invoice.invoiceId}/paid`, { token: T.admin, json: {} });
  await ok(`/admin/bookings/${running.bookingId}/cancel`, { token: T.manager, json: { reason: 'Plans changed' } });
  assert.equal((await remove()).status, 409); // refund still due
  await ok(`/admin/invoices/${invoice.invoiceId}/refunded`, { token: T.admin, json: {} });
  assert.equal((await remove()).status, 204);

  assert.equal((await call('/advertiser/profile', { token })).status, 401);
  const kept = await ok(`/admin/bookings/${open.bookingId}`, { token: T.admin });
  assert.equal(kept.status, 'CANCELLED');
  const records = JSON.stringify([kept, await ok(`/admin/bookings/${running.bookingId}`, { token: T.admin }), await store.find('bookings', { leadId: second }), await store.find('alerts', {}), await ok('/admin/payments', { token: T.admin }), await ok('/admin/advertisers', { token: T.admin })]);
  assert.doesNotMatch(records, /Leaving|9200000031|Call me/);
  const old = (await store.find('advertisers', { company: 'Deleted account' }))[0];
  assert.equal((await call(`/admin/advertisers/${old.advertiserId}/active`, { token: T.admin, json: { active: true } })).status, 404);
  const again = await signIn('advertiser', mobile); // the number can start afresh
  assert.equal((await ok('/advertiser/bookings', { token: again })).length, 0);
});

test('an owner deletes the account: refused while booked or owed, then walls, photos and details are gone', async () => {
  const mobile = '9100000031';
  const keep = T.owner;
  const token = await signIn('owner', mobile);
  T.owner = token;
  let agreed;
  let fresh;
  try {
    agreed = await makeAvailable({ lengthFt: 81, ownerName: 'Vanishing Owner' });
    fresh = await register(token, { lengthFt: 82, ownerName: 'Vanishing Owner' });
  } finally { T.owner = keep; }
  const photo = (await ok(`/owner/walls/${fresh}`, { token })).cover;
  const agreedPhoto = (await ok(`/owner/walls/${agreed}`, { token })).cover;
  const remove = () => call('/owner/profile', { token, method: 'DELETE' });

  const booking = await ok('/admin/bookings', { token: T.manager, json: { wallId: agreed, name: 'Walk In', company: 'Walkin Two', mobile: '9200000032', adMedium: 'BANNER', startDate: day(), months: 1, pricePerMonth: 6000 } });
  assert.equal((await remove()).status, 409); // booked
  assert.equal((await ok('/owner/walls', { token })).length, 2);
  await ok(`/admin/bookings/${booking.bookingId}/cancel`, { token: T.manager, json: { reason: 'Client changed plans' } });
  await ok('/admin/payments', { token: T.admin, json: { leadId: agreed, month: day().slice(0, 7), amount: 5200 } });
  assert.equal((await remove()).status, 409); // rent due
  const owed = (await ok('/owner/payments', { token })).items[0];
  await ok(`/admin/payments/${owed.id}/paid`, { token: T.admin, json: {} });
  const request = await ok('/advertiser/bookings', { token: T.rival, json: { wallId: agreed, adMedium: 'BANNER', startDate: day(3), months: 2 } });

  assert.equal((await remove()).status, 204);
  for (const path of ['/owner/profile', '/owner/walls', '/owner/payments']) assert.equal((await call(path, { token })).status, 401, path);
  assert.equal((await call(`/public/walls/${agreed}`)).status, 404);
  assert.equal((await call(`/admin/leads/${fresh}`, { token: T.admin })).status, 404);
  for (const url of [photo, agreedPhoto]) assert.equal((await fetch(base + url)).status, 404);
  assert.equal((await ok(`/advertiser/bookings/${request.bookingId}`, { token: T.rival })).status, 'DECLINED');
  const lead = await ok(`/admin/leads/${agreed}`, { token: T.admin });
  assert.equal(lead.status, 'REJECTED');
  assert.deepEqual(lead.actions, []);
  assert.doesNotMatch(JSON.stringify([lead, await store.find('alerts', {}), await ok('/admin/payments', { token: T.admin }), await ok('/admin/owners', { token: T.admin })]), /Vanishing|9100000031|Tonk Road/);
  assert.ok((await ok('/admin/payments', { token: T.admin })).owner.some((p) => p.leadId === agreed && p.status === 'PAID')); // the accounts stay complete
  assert.equal((await ok('/owner/walls', { token: await signIn('owner', mobile) })).length, 0);
});

test('a token for a missing or malformed person is refused', async () => {
  assert.equal((await call('/admin/leads', { token: await startSession('nobody', 'staff') })).status, 401);
  assert.equal((await call('/admin/payments/not-an-id/paid', { token: T.admin, json: {} })).status, 409);
  assert.equal((await call('/admin/leads/%7B%22$ne%22:1%7D', { token: T.admin })).status, 404);
});
