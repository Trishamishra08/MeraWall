import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);
const KEY_BYTES = 32;
// Slow and memory-hungry on purpose: a stolen database must not give the passwords away.
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

/** The password itself is never stored, only "scrypt:salt:hash". */
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  return `scrypt:${salt.toString('base64url')}:${(await scrypt(password, salt, KEY_BYTES, COST)).toString('base64url')}`;
}

const UNKNOWN = `scrypt:${crypto.randomBytes(16).toString('base64url')}:${crypto.randomBytes(KEY_BYTES).toString('base64url')}`;

/** Without a stored password the work is done all the same, so the time taken does not tell which emails exist. */
export async function checkPassword(password, stored) {
  const [, salt, hash] = (stored || UNKNOWN).split(':');
  const found = await scrypt(password, Buffer.from(salt, 'base64url'), KEY_BYTES, COST);
  return crypto.timingSafeEqual(found, Buffer.from(hash, 'base64url')) && Boolean(stored);
}
