/** The first person in: npm run super-admin -- 98XXXXXXXX "Full Name". Everyone else is added in the panel. */
import { staffSchema } from '@merawall/shared';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { platformStore as store } from '../src/modules/platform/platform.js';

const [mobile, name] = process.argv.slice(2);
const input = staffSchema.safeParse({ mobile, name, role: 'SUPER_ADMIN' });
if (!input.success) {
  console.error('Usage: npm run super-admin -- <10-digit mobile> "<full name>"');
  process.exit(1);
}
await connectDb();
try {
  if (await store.one('staff', { mobile })) console.log(`${mobile} is already a staff member.`);
  else {
    await store.insert('staff', { staffId: `ST-${await store.next('staff')}`, ...input.data });
    console.log(`${name} can now sign in to the Super Admin Panel.`);
  }
} finally {
  await disconnectDb();
}
