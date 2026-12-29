/** Copies the photos and videos used by the database from backend/uploads to Cloudinary. Safe to run again. The local files stay. */
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { env } from '../src/config/env.js';
import { connectDb, dbLabel, disconnectDb } from '../src/config/db.js';
import { storage } from '../src/integrations/storage.js';
import { platformStore as store } from '../src/modules/platform/platform.js';

if (env.storageDriver !== 'cloudinary') {
  console.error('Set STORAGE_DRIVER=cloudinary and CLOUDINARY_URL in backend/.env first.');
  process.exit(1);
}
await connectDb();
try {
  const [leads, bookings, site] = await Promise.all([store.find('leads', {}), store.find('bookings', {}), store.one('content', { key: 'site' })]);
  const keys = [...new Set([
    ...leads.flatMap((l) => [...l.media.map((m) => m.key), ...(l.visit?.photos ?? [])]), ...bookings.map((b) => b.proofKey), site?.data.logo, site?.data.banner?.image,
  ].filter(Boolean))];
  console.log(`${keys.length} files are used by the ${dbLabel}`);
  const count = { there: 0, copied: 0, missing: 0, failed: 0 };
  const copy = async (key) => {
    if ((await fetch(storage.publicUrl(key), { method: 'HEAD' })).ok) return 'there';
    const temp = path.join(os.tmpdir(), `merawall-${randomUUID()}`);
    try {
      await fs.copyFile(path.join(env.uploadDir, key), temp);
    } catch {
      console.error(`Not on this computer: ${key}`);
      return 'missing';
    }
    return storage.save(temp, key).then(() => 'copied', (err) => { console.error(`${key}: ${err.message}`); return 'failed'; });
  };
  for (let i = 0; i < keys.length; i += 4) for (const result of await Promise.all(keys.slice(i, i + 4).map(copy))) count[result] += 1;
  console.log(`Copied ${count.copied}, already there ${count.there}, missing ${count.missing}, failed ${count.failed}`);
  if (count.missing || count.failed) process.exitCode = 1;
} finally {
  await disconnectDb();
}
