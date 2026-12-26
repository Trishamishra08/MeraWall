import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

export async function connectDb(uri = env.mongoUri, { waitMs = 10_000 } = {}) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: waitMs });
  // Unique indexes guard against duplicates, so they must exist before traffic.
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
}

export const disconnectDb = () => mongoose.disconnect();
