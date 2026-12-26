/** Sample branches, staff, an owner with walls and an advertiser. Safe to run again: it only adds what is missing. */
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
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
const STAFF = [
  ['Anita Verma', '9000000002', 'ADMIN'],
  ['Rajesh Kumar', '9000000003', 'BRANCH_MANAGER', 'Jaipur Branch'],
  ['Imran Khan', '9000000004', 'FIELD_EXECUTIVE', 'Jaipur Branch'],
  ['Pooja Jain', '9000000005', 'BRANCH_MANAGER', 'Indore Branch'],
  ['Deepak Patel', '9000000006', 'FIELD_EXECUTIVE', 'Indore Branch'],
];
const INDORE = { address: '12, Vijay Nagar', city: 'Indore', district: 'Indore', state: 'Madhya Pradesh', pincode: '452010', location: { lat: 22.7533, lng: 75.8937 } };
const JAIPUR = { address: 'Plot 24, Tonk Road', city: 'Jaipur', district: 'Jaipur', state: 'Rajasthan', pincode: '302015', location: { lat: 26.8505, lng: 75.7925 } };
/** `until`: how far the wall has come. */
const WALLS = [
  { photo: 'wall-3.jpg', wallType: 'BUILDING', lengthFt: 60, heightFt: 20, rentAmount: 8000, facing: 'HIGHWAY', ...JAIPUR, until: 'AVAILABLE' },
  { photo: 'wall-2.jpg', wallType: 'SHOP', lengthFt: 30, heightFt: 12, rentAmount: 3500, facing: 'MARKET', ...INDORE, until: 'AVAILABLE' },
  { photo: 'wall-1.jpg', wallType: 'HOUSE', lengthFt: 40, heightFt: 15, rentAmount: 5000, facing: 'MAIN_ROAD', ...JAIPUR, until: 'UNDER_VERIFICATION' },
  { photo: 'wall-2.jpg', wallType: 'SHOP', lengthFt: 25, heightFt: 10, rentAmount: 2500, facing: 'MARKET', ...INDORE, until: 'NEW' },
];
const today = new Date().toISOString().slice(0, 10);

async function superAdmin() {
  const found = await store.one('staff', { role: 'SUPER_ADMIN', active: true });
  return found ?? store.insert('staff', { staffId: `ST-${await store.next('staff')}`, name: 'Vikram Singh', mobile: '9000000001', role: 'SUPER_ADMIN', branchId: '', active: true });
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
  for (const [name, mobile, role, branch] of STAFF) {
    if (await store.one('staff', { mobile })) continue;
    await ask('POST', '/staff', { name, mobile, role, branchId: branch ? (await store.one('branches', { name: branch })).branchId : '', active: true });
  }
  const owner = await findOrCreateOwner(OWNER);
  if (!(await store.one('leads', { ownerId: owner.id, status: 'AVAILABLE' }))) for (const wall of WALLS) await addWall(ask, owner.id, wall);
  if (!(await store.one('advertisers', { mobile: ADVERTISER }))) {
    const { id } = await platform.signInAdvertiser(ADVERTISER);
    await platform.advertiser(id, { method: 'PUT', path: '/profile', query: {}, body: { name: 'Neha Kapoor', company: 'Sample Tea Company', whatsapp: ADVERTISER, city: 'Jaipur', gstin: '' } });
  }
  console.log(`Sample data is ready. The OTP is shown on screen in development.
  Super Admin Panel  ${boss.mobile}
  Admin Panel        ${STAFF.map(([, mobile, role]) => `${mobile} (${role.toLowerCase().replace('_', ' ')})`).join(', ')}
  Owner App          ${OWNER}
  Advertiser App     ${ADVERTISER}`);
} finally {
  await disconnectDb();
}
