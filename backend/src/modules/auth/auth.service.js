import crypto from 'node:crypto';
import { env } from '../../config/env.js';
import { badRequest, tooMany } from '../../core/errors.js';
import { sms } from '../../integrations/sms.js';
import { Otp, clearCount, countOtp } from './otp.model.js';

const OTP_TTL_MS = 5 * 60_000;
const RESEND_MS = 30_000;
const MAX_ATTEMPTS = 5;
const HOUR_MS = 60 * 60_000;
const MAX_PER_HOUR = 10;
const LOGIN_WINDOW_MS = 15 * 60_000;
const MAX_LOGINS = 10;

const hash = (key, otp) => crypto.createHmac('sha256', env.jwtSecret).update(`${key}:${otp}`).digest('hex');

/** One number can be an owner, an advertiser and staff, so each audience has its own OTP. */
const keyFor = (mobile, audience) => `${audience}:${mobile}`;

export async function requestOtp(mobile, audience) {
  sms.check(mobile);
  const key = keyFor(mobile, audience);
  const now = Date.now();
  const existing = await Otp.findOne({ key });
  if (existing && now - existing.sentAt.getTime() < RESEND_MS) {
    throw tooMany('OTP already sent. Please wait 30 seconds before asking again.');
  }
  // Per number, whatever the IP address: nobody can flood a phone or keep guessing with fresh codes.
  if ((await countOtp(key, HOUR_MS)) > MAX_PER_HOUR) throw tooMany('Too many OTPs for this number. Please try again after an hour.');
  const otp = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  await Otp.findOneAndUpdate(
    { key },
    { otpHash: hash(key, otp), attempts: 0, sentAt: new Date(now), expiresAt: new Date(now + OTP_TTL_MS) },
    { upsert: true },
  );
  await sms.sendOtp(mobile, otp);
  return { resendInSeconds: RESEND_MS / 1000, ...(sms.exposesOtp && { devOtp: otp }) };
}

/** Wrong passwords are counted per email, whatever the IP address. The count starts again after a correct one. */
export async function limitLogin(email, attempt) {
  const key = `login:${email}`;
  // Counted before the check, so parallel guesses cannot pass the limit.
  if ((await countOtp(key, LOGIN_WINDOW_MS)) > MAX_LOGINS) throw tooMany('Too many wrong tries. Please wait 15 minutes.');
  const answer = await attempt();
  await clearCount(key);
  return answer;
}

export async function checkOtp(mobile, otp, audience) {
  const key = keyFor(mobile, audience);
  // Count the attempt first, atomically, so parallel guesses cannot pass the limit.
  const record = await Otp.findOneAndUpdate(
    { key, expiresAt: { $gt: new Date() }, attempts: { $lt: MAX_ATTEMPTS } },
    { $inc: { attempts: 1 } },
  );
  if (!record) throw badRequest('OTP has expired. Please request a new one.');
  const matches = crypto.timingSafeEqual(Buffer.from(record.otpHash), Buffer.from(hash(key, otp)));
  if (!matches) throw badRequest('Incorrect OTP', { otp: 'Incorrect OTP' });

  // Deleting decides the winner if the same OTP is sent twice at once.
  const { deletedCount } = await Otp.deleteOne({ _id: record._id, otpHash: record.otpHash });
  if (!deletedCount) throw badRequest('OTP has expired. Please request a new one.');
}
