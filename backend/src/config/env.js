import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
try {
  process.loadEnvFile(path.join(root, '.env'));
} catch (err) {
  if (err.code !== 'ENOENT') throw err;
}

const e = process.env;
const isProduction = e.NODE_ENV === 'production';

/** The service account file of Firebase: its text as it is, or in base64 to fit on one line. null = not usable. */
function serviceAccount(value) {
  try {
    const account = JSON.parse(value.startsWith('{') ? value : Buffer.from(value, 'base64').toString('utf8'));
    return account.project_id && account.client_email && account.private_key ? account : null;
  } catch {
    return null;
  }
}
const firebase = (e.FIREBASE_SERVICE_ACCOUNT ?? '').trim();

export const env = Object.freeze({
  isProduction,
  port: Number(e.PORT || 4000),
  mongoUri: e.MONGODB_URI || 'mongodb://127.0.0.1:27018/merawall',
  jwtSecret: e.JWT_SECRET ?? '',
  corsOrigins: (e.CORS_ORIGINS || 'http://localhost:5180').split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean),
  otpDriver: e.OTP_DRIVER || 'console',
  otpTestNumbers: (e.OTP_TEST_NUMBERS || '').split(',').map((s) => s.trim()).filter(Boolean),
  storageDriver: e.STORAGE_DRIVER || 'local',
  cloudinaryUrl: e.CLOUDINARY_URL ?? '',
  /** Without it nothing is sent to phones and browsers; the bell inside the apps still works. */
  firebase: firebase ? serviceAccount(firebase) : undefined,
  uploadDir: e.UPLOAD_DIR || path.join(root, 'uploads'),
  trustProxy: Number(e.TRUST_PROXY || 0),
});

/** Every problem at once, so the settings are fixed in one go. Values are never printed: they may be secrets. */
const problems = [];
if (env.jwtSecret.length < 32) {
  problems.push('JWT_SECRET must have at least 32 characters. Make one with:\n    node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"');
}
if (!/^mongodb(\+srv)?:\/\//.test(env.mongoUri)) problems.push('MONGODB_URI must start with mongodb:// or mongodb+srv://');
if (/<[^>]*>/.test(env.mongoUri)) problems.push('MONGODB_URI still has a placeholder such as <db_password>. Put the real value there, without < and >');
if (env.storageDriver === 'cloudinary' && !/^cloudinary:\/\/\d+:[\w-]+@[\w-]+$/.test(env.cloudinaryUrl)) {
  problems.push('CLOUDINARY_URL must look like cloudinary://API_KEY:API_SECRET@CLOUD_NAME, without < and >');
}
if (env.otpDriver === 'test' && !(env.otpTestNumbers.length && env.otpTestNumbers.every((n) => /^[6-9]\d{9}$/.test(n)))) {
  problems.push('OTP_DRIVER=test needs OTP_TEST_NUMBERS: 10-digit mobile numbers with commas between them');
}
if (env.firebase === null) problems.push('FIREBASE_SERVICE_ACCOUNT must be the whole content of the service account file from Firebase');
if (isProduction) {
  if (!e.MONGODB_URI) problems.push('MONGODB_URI is required in production');
  if (!e.CORS_ORIGINS) problems.push('CORS_ORIGINS is required in production');
  if (env.corsOrigins.includes('*')) problems.push('CORS_ORIGINS must name each website, not *');
  if (env.otpDriver === 'console') problems.push('OTP_DRIVER=console is not allowed in production: configure an SMS provider, or use OTP_DRIVER=test for a trial');
}
if (problems.length) {
  console.error(`The backend cannot start. Please fix backend/.env (see backend/.env.example):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
