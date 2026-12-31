import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { unauthorized } from './errors.js';
import { removePushTokens } from './push-tokens.js';

const ISSUER = 'merawall';
const LIFETIME_S = 30 * 24 * 60 * 60;
const SEEN_EVERY_MS = 60 * 60_000;

/**
 * One record per sign-in. A token works only while its record exists, so signing out really ends it.
 * Only a hash of the token's id is stored: a copy of the database cannot be used to sign in.
 */
export const Session = mongoose.model('Session', new mongoose.Schema({
  tokenHash: { type: String, required: true, unique: true },
  audience: { type: String, required: true },
  subject: { type: String, required: true },
  device: { type: String, default: '' },
  lastUsedAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: { createdAt: true, updatedAt: false } }).index({ audience: 1, subject: 1 }));

export const hash = (id) => crypto.createHash('sha256').update(id).digest('hex');

/** Every token is bound to one audience, so an owner token never opens a staff route. */
export async function startSession(subject, audience, device = '') {
  const id = crypto.randomBytes(32).toString('base64url');
  const now = Date.now();
  await Session.create({ tokenHash: hash(id), audience, subject: String(subject), device: device.slice(0, 200), lastUsedAt: now, expiresAt: now + LIFETIME_S * 1000 });
  return jwt.sign({}, env.jwtSecret, { subject: String(subject), audience, issuer: ISSUER, jwtid: id, expiresIn: LIFETIME_S, algorithm: 'HS256' });
}

/** Notifications stop with the sign-in. */
export const endSession = (sessionId) => Promise.all([Session.deleteOne({ _id: sessionId }), removePushTokens({ session: sessionId })]);
/** Every device of one person, perhaps except the one in use. */
export function endSessions(audience, subject, exceptId) {
  const person = { audience, subject: String(subject) };
  return Promise.all([
    Session.deleteMany({ ...person, ...(exceptId && { _id: { $ne: exceptId } }) }),
    removePushTokens({ ...person, ...(exceptId && { session: { $ne: exceptId } }) }),
  ]);
}

/** Where one person is signed in, latest first. */
export async function listSessions(audience, subject, currentId) {
  const list = await Session.find({ audience, subject: String(subject), expiresAt: { $gt: new Date() } }).sort({ lastUsedAt: -1 }).lean();
  return list.map((s) => ({ id: s._id, device: s.device, createdAt: s.createdAt, lastUsedAt: s.lastUsedAt, expiresAt: s.expiresAt, current: s._id.equals(currentId) }));
}

function readToken(req, audience) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized();
  try {
    return jwt.verify(token, env.jwtSecret, { audience, issuer: ISSUER, algorithms: ['HS256'] });
  } catch {
    throw unauthorized();
  }
}

export const requireAudience = (audience) => async (req, _res, next) => {
  const { sub, jti } = readToken(req, audience);
  const session = jti && (await Session.findOne({ tokenHash: hash(jti), audience, subject: sub }).lean());
  if (!session) throw unauthorized();
  if (Date.now() - session.lastUsedAt.getTime() > SEEN_EVERY_MS) await Session.updateOne({ _id: session._id }, { lastUsedAt: new Date() });
  req.userId = sub;
  req.sessionId = session._id;
  req.sessionEndsAt = session.expiresAt;
  next();
};
