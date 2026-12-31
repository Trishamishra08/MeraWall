import { createApp } from './app.js';
import { connectDb, dbHelp, dbLabel, disconnectDb, isLocalDb } from './config/db.js';
import { env } from './config/env.js';
import { setPushSender } from './modules/push/push.service.js';

const app = createApp();
// The first dev run downloads MongoDB, so give the database time to appear.
try {
  await connectDb(env.mongoUri, { waitMs: isLocalDb && !env.isProduction ? 15 * 60_000 : 15_000 });
} catch (err) {
  console.error(`Could not connect to the ${dbLabel}: ${err.message}\n${dbHelp(err)}`);
  process.exit(1);
}
console.log(`Connected to the ${dbLabel}`);
if (!isLocalDb && !env.isProduction) console.warn('Development mode with a remote database: OTPs are returned in the answer, so keep this backend on your own computer.');
if (env.firebase) {
  const { firebaseSender } = await import('./integrations/firebase.js');
  setPushSender(firebaseSender(env.firebase));
}
console.log(`Push notifications are ${env.firebase ? 'on' : 'off: FIREBASE_SERVICE_ACCOUNT is empty'}`);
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
