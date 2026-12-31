/**
 * Copies the whole database to a folder, or puts a copy back.
 *   npm run backup                                  new folder in <home>/.merawall/backups
 *   node backend/scripts/backup.js restore FOLDER   only into an empty database
 * The files hold personal details: keep them private. Photos are in Cloudinary and not included.
 */
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { dbLabel, dbOptions } from '../src/config/db.js';

const { EJSON } = mongoose.mongo.BSON;
/** Sign-ins, their push tokens and codes are short-lived: after a restore everyone signs in again. */
const SKIP = ['sessions', 'signin_otps', 'signin_otp_counts', 'push_tokens_web', 'push_tokens_app'];
const [action = 'save', folder] = process.argv.slice(2);

// Not connectDb: that creates the collections, and restore needs to see whether the database is empty.
mongoose.set('autoCreate', false);
await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 15_000, ...dbOptions });
const { db } = mongoose.connection;
try {
  if (action === 'restore' && folder) {
    const used = [];
    for (const { name } of await db.listCollections().toArray()) if (!SKIP.includes(name) && (await db.collection(name).findOne())) used.push(name);
    if (used.length) throw new Error(`The ${dbLabel} already has data (${used.join(', ')}). Nothing was changed.`);
    for (const file of (await fs.readdir(folder)).filter((f) => f.endsWith('.json'))) {
      const docs = EJSON.parse(await fs.readFile(path.join(folder, file), 'utf8'), { relaxed: false });
      if (docs.length) await db.collection(path.basename(file, '.json')).insertMany(docs);
      console.log(`${file}: ${docs.length} records`);
    }
    console.log(`Restored to the ${dbLabel}`);
  } else if (action === 'save') {
    const target = path.join(process.env.BACKUP_DIR || path.join(os.homedir(), '.merawall', 'backups'), new Date().toISOString().slice(0, 19).replaceAll(':', '-'));
    await fs.mkdir(target, { recursive: true });
    let total = 0;
    for (const { name } of await db.listCollections().toArray()) {
      if (SKIP.includes(name) || name.startsWith('system.')) continue;
      const docs = await db.collection(name).find().toArray();
      await fs.writeFile(path.join(target, `${name}.json`), EJSON.stringify(docs, { relaxed: false }));
      total += docs.length;
    }
    console.log(`Saved ${total} records of the ${dbLabel} to ${target}`);
  } else throw new Error('Usage: backup.js [save] | backup.js restore FOLDER');
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
