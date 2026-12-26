import { createApp } from './app.js';
import { connectDb, disconnectDb } from './config/db.js';
import { env } from './config/env.js';

const app = createApp();
// The first dev run downloads MongoDB, so give the database time to appear.
await connectDb(env.mongoUri, { waitMs: env.isProduction ? 15_000 : 15 * 60_000 });
const server = app.listen(env.port, (err) => {
  if (err) throw err;
  console.log(`API ready on http://localhost:${env.port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(async () => {
    await disconnectDb();
    process.exit(0);
  }));
}
