/** Local MongoDB for development. No install needed; data survives restarts. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MONGO_BINARY } from './mongo-version.js';

// Outside the project on purpose: OneDrive must not sync live database files.
const dbPath = path.join(os.homedir(), '.merawall', 'dev-db');
fs.mkdirSync(dbPath, { recursive: true });
console.log('Starting development database (the first run downloads MongoDB)...');
const db = await MongoMemoryServer.create({ binary: MONGO_BINARY, instance: { port: 27018, dbPath, storageEngine: 'wiredTiger' } });
console.log(`Database ready on ${db.getUri()} (data in ${dbPath})`);

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await db.stop({ doCleanup: false });
    process.exit(0);
  });
}
