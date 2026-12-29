import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

const [, address, name] = env.mongoUri.match(/^mongodb(?:\+srv)?:\/\/(?:[^@/]*@)?([^/?]+)(?:\/([^?]*))?/) ?? [];
export const isLocalDb = /^(127\.0\.0\.1|localhost)(:|$)/.test(address ?? '');
/** For the log: never the user name or password. */
export const dbLabel = `${isLocalDb ? 'local' : 'remote'} database "${name || 'merawall'}" on ${address}`;

/** An address copied from Atlas has no database name, and MongoDB would then quietly use one called "test". */
export const dbOptions = name ? {} : { dbName: 'merawall' };

export async function connectDb(uri = env.mongoUri, { waitMs = 10_000 } = {}) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: waitMs, ...(uri === env.mongoUri && dbOptions) });
  // Unique indexes guard against duplicates, so they must exist before traffic.
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
}

export const isDbReady = () => mongoose.connection.readyState === mongoose.ConnectionStates.connected;
export const disconnectDb = () => mongoose.disconnect();

/** What to check when connecting fails, in plain words. */
export function dbHelp(err) {
  if (/auth/i.test(err.message)) return 'The user name or password in MONGODB_URI is wrong. Special characters in the password must be URL-encoded (@ becomes %40).';
  if (isLocalDb) return 'Is the local database running? Start it with: npm run dev:db';
  return 'Check the address in MONGODB_URI, and in Atlas allow this computer under Network Access.';
}
