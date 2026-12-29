/**
 * The first person in, or a Super Admin who forgot the password: npm run super-admin -- you@example.com "Full Name"
 * Prints a random password once. Everyone else is added in the panel.
 */
import crypto from 'node:crypto';
import { newStaffSchema } from '@merawall/shared';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { platformStore as store } from '../src/modules/platform/platform.js';

const [address, fullName] = process.argv.slice(2);
const password = crypto.randomBytes(12).toString('base64url');
const input = newStaffSchema.safeParse({ email: address, name: fullName, password, role: 'SUPER_ADMIN' });
if (!input.success) {
  console.error('Usage: npm run super-admin -- <email> "<full name>"');
  process.exit(1);
}
const { password: _, ...person } = input.data;
await connectDb();
try {
  const found = await store.one('staff', { email: person.email });
  if (found && (found.role !== 'SUPER_ADMIN' || !found.active)) {
    console.error(`${person.email} is already a staff member, but not an active Super Admin. Change this in the panel.`);
    process.exitCode = 1;
  } else {
    const passwordHash = await store.hashPassword(password);
    if (found) {
      await store.update('staff', { staffId: found.staffId }, { set: { passwordHash } });
      await store.endSessions('staff', found.staffId);
    } else await store.insert('staff', { staffId: `ST-${await store.next('staff')}`, ...person, passwordHash });
    console.log(`Super Admin Panel\n  Email     ${person.email}\n  Password  ${password}\nChange the password in My Account after signing in.`);
  }
} finally {
  await disconnectDb();
}
