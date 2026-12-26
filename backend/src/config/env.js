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

export const env = {
  isProduction,
  port: Number(e.PORT || 4000),
  mongoUri: e.MONGODB_URI || 'mongodb://127.0.0.1:27018/merawall',
  jwtSecret: e.JWT_SECRET || 'dev-only-secret-change-me-before-production',
  corsOrigins: (e.CORS_ORIGINS || 'http://localhost:5180').split(',').map((s) => s.trim()),
  otpDriver: e.OTP_DRIVER || 'console',
  storageDriver: e.STORAGE_DRIVER || 'local',
  uploadDir: e.UPLOAD_DIR || path.join(root, 'uploads'),
  trustProxy: Number(e.TRUST_PROXY || 0),
};

if (isProduction) {
  if (!e.JWT_SECRET || e.JWT_SECRET.length < 32) throw new Error('JWT_SECRET (32+ characters) is required in production');
  if (!e.MONGODB_URI) throw new Error('MONGODB_URI is required in production');
  if (env.otpDriver === 'console') throw new Error('OTP_DRIVER=console is not allowed in production: configure an SMS provider');
}
