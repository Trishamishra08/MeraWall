/**
 * Puts the service account file of Firebase into backend/.env. The key itself is never shown.
 *   npm run firebase:key -- "C:/Users/me/Downloads/name-firebase-adminsdk-....json"
 */
import fs from 'node:fs';

const file = process.argv[2];
const settings = new URL('../.env', import.meta.url);
try {
  if (!file) throw new Error('Usage: npm run firebase:key -- PATH_OF_THE_FILE');
  const account = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (account.type !== 'service_account' || !account.private_key) throw new Error('This is not a service account file. In Firebase: Project settings > Service accounts > Generate new private key.');
  const line = `FIREBASE_SERVICE_ACCOUNT=${Buffer.from(JSON.stringify(account)).toString('base64')}`;
  const text = fs.readFileSync(settings, 'utf8');
  fs.writeFileSync(settings, /^FIREBASE_SERVICE_ACCOUNT=.*$/m.test(text) ? text.replace(/^FIREBASE_SERVICE_ACCOUNT=.*$/m, line) : `${text.trimEnd()}\n\n# Notifications to phones and browsers. Secret.\n${line}\n`);
  console.log(`Saved the key ${account.private_key_id.slice(0, 6)}... of the project ${account.project_id} in backend/.env. Restart the backend.`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
