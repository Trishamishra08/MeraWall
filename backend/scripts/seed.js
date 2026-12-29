/**
 * First staff accounts, sample branches, an owner with walls and an advertiser. Emails and passwords come from SEED_* in backend/.env.
 * Safe to run again: it only adds what is missing, so what people changed in the panels stays.
 */
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { STAFF_ROLE_LABEL, newStaffSchema } from '@merawall/shared';
import { env } from '../src/config/env.js';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { submitLead } from '../src/modules/leads/lead.service.js';
import { findOrCreateOwner } from '../src/modules/owners/owner.service.js';
import { platform, platformStore as store } from '../src/modules/platform/platform.js';

if (env.isProduction) throw new Error('Demo data must not be loaded in production');

const OWNER = '9876543210';
const ADVERTISER = '9000000201';
const BRANCHES = [
  { name: 'Jaipur Branch', city: 'Jaipur', districts: ['Jaipur', 'Ajmer', 'Kota', 'Udaipur'] },
  { name: 'Indore Branch', city: 'Indore', districts: ['Indore'] },
];
/** One person per role. The manager and the field executive work in the Jaipur branch. */
const STAFF = Object.keys(STAFF_ROLE_LABEL).map((role) => {
  const setting = (name) => process.env[`SEED_${role}_${name}`] ?? '';
  const person = { role, name: setting('NAME') || STAFF_ROLE_LABEL[role], email: setting('EMAIL'), password: setting('PASSWORD') };
  if (!newStaffSchema.safeParse({ ...person, branchId: 'later' }).success) throw new Error(`Set SEED_${role}_EMAIL and SEED_${role}_PASSWORD (at least 8 characters) in backend/.env`);
  return person;
});
const INDORE = { address: '12, Vijay Nagar', city: 'Indore', district: 'Indore', state: 'Madhya Pradesh', pincode: '452010', location: { lat: 22.7533, lng: 75.8937 } };
const KOTA = { address: 'Shop 3, Gumanpura Market', city: 'Kota', district: 'Kota', state: 'Rajasthan', pincode: '324007', location: { lat: 25.17, lng: 75.85 } };
const JAIPUR = { address: 'Plot 24, Tonk Road', city: 'Jaipur', district: 'Jaipur', state: 'Rajasthan', pincode: '302015', location: { lat: 26.8505, lng: 75.7925 } };
/** `until`: how far the wall has come. */
const WALLS = [
  { photo: 'wall-3.jpg', wallType: 'BUILDING', lengthFt: 60, heightFt: 20, rentAmount: 8000, facing: 'HIGHWAY', ...JAIPUR, until: 'AVAILABLE' },
  { photo: 'wall-2.jpg', wallType: 'SHOP', lengthFt: 30, heightFt: 12, rentAmount: 3500, facing: 'MARKET', ...KOTA, until: 'AVAILABLE' },
  { photo: 'wall-1.jpg', wallType: 'HOUSE', lengthFt: 40, heightFt: 15, rentAmount: 5000, facing: 'MAIN_ROAD', ...JAIPUR, until: 'UNDER_VERIFICATION' },
  { photo: 'wall-2.jpg', wallType: 'SHOP', lengthFt: 25, heightFt: 10, rentAmount: 2500, facing: 'MARKET', ...INDORE, until: 'NEW' },
];
const today = new Date().toISOString().slice(0, 10);

async function superAdmin() {
  const found = await store.one('staff', { role: 'SUPER_ADMIN', active: true });
  if (found) return found;
  const { password, ...person } = newStaffSchema.parse(STAFF.find((s) => s.role === 'SUPER_ADMIN'));
  return store.insert('staff', { staffId: `ST-${await store.next('staff')}`, ...person, passwordHash: await store.hashPassword(password) });
}

async function addWall(ask, ownerId, { photo, until, ...wall }) {
  const source = new URL(`./demo/${photo}`, import.meta.url);
  const files = {};
  for (const slot of ['front', 'road', 'side']) {
    const temp = path.join(os.tmpdir(), `merawall-${randomUUID()}`);
    await fs.copyFile(source, temp);
    files[slot] = [{ path: temp, size: (await fs.stat(temp)).size }];
  }
  const { leadId } = await submitLead(ownerId, {
    ...wall, clientRef: randomUUID(), ownerName: 'Ramesh Sharma', whatsapp: OWNER, adMedium: 'BOTH', ownership: 'OWN', areaSqFt: wall.lengthFt * wall.heightFt, rentPeriod: 'MONTHLY',
  }, files);
  const move = (body) => ask('POST', `/leads/${leadId}/status`, body);
  if (until !== 'NEW') {
    const [executive] = await ask('GET', `/leads/${leadId}/assignees`);
    await ask('POST', `/leads/${leadId}/assign`, { staffId: executive.staffId });
    await move({ status: 'CONTACTED' });
    await move({ status: 'SITE_VISIT_PENDING', visitAt: today });
    await ask('POST', `/leads/${leadId}/visit`, {
      photosOk: true, locationOk: true, ownershipOk: true, lengthFt: wall.lengthFt, heightFt: wall.heightFt, note: 'Wall is clear and matches the photos.', location: wall.location,
      photos: [`data:image/jpeg;base64,${(await fs.readFile(source)).toString('base64')}`],
    });
  }
  if (until === 'AVAILABLE') {
    await move({ status: 'APPROVED' });
    await move({ status: 'AGREEMENT_PENDING' });
    await move({ status: 'AVAILABLE', agreement: { rentPerMonth: wall.rentAmount, startDate: today, months: 12 } });
  }
  console.log(`Added wall ${leadId}`);
}

await connectDb();
try {
  const boss = await superAdmin();
  const ask = (method, url, body) => platform.staff(boss.staffId, 'super-admin', { method, path: url, body, query: {} });

  for (const branch of BRANCHES) if (!(await store.one('branches', { name: branch.name }))) await ask('POST', '/branches', branch);
  const { branchId } = await store.one('branches', { districts: 'Jaipur' });
  for (const person of STAFF) if (!(await store.one('staff', { role: person.role }))) await ask('POST', '/staff', { ...person, branchId });
  const owner = await findOrCreateOwner(OWNER);
  if (!(await store.one('leads', { ownerId: owner.id, status: 'AVAILABLE' }))) for (const wall of WALLS) await addWall(ask, owner.id, wall);
  if (!(await store.one('advertisers', { mobile: ADVERTISER }))) {
    const { id } = await platform.signInAdvertiser(ADVERTISER);
    await platform.advertiser(id, { method: 'PUT', path: '/profile', query: {}, body: { name: 'Neha Kapoor', company: 'Sanjh Tea Company', whatsapp: ADVERTISER, city: 'Jaipur', gstin: '' } });
  }
  const team = await store.find('staff', { active: true });
  console.log(`Sample data is ready. Staff sign in with email and password, owners and advertisers with an OTP (shown on screen in development).
${team.reverse().map((s) => `  ${STAFF_ROLE_LABEL[s.role].padEnd(17)}  ${s.email}`).join('\n')}
  Owner App          ${OWNER}
  Advertiser App     ${ADVERTISER}`);
} finally {
  await disconnectDb();
}
