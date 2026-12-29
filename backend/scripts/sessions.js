/**
 * Shows that sign-ins are kept in the database.
 *   npm run sessions                         everyone who is signed in now
 *   node backend/scripts/sessions.js TOKEN   checks one token, step by step
 */
import jwt from 'jsonwebtoken';
import { env } from '../src/config/env.js';
import { connectDb, dbLabel, disconnectDb } from '../src/config/db.js';
import { Session, hash } from '../src/core/tokens.js';

const token = process.argv[2]?.replace(/^Bearer\s+/i, '');
const time = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

await connectDb();
try {
  console.log(`Looking in the ${dbLabel}, collection "sessions"\n`);
  if (!token) {
    const list = await Session.find({ expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 }).lean();
    console.table(list.map((s) => ({ who: `${s.audience} ${s.subject}`, 'signed in': time(s.createdAt), 'last used': time(s.lastUsedAt), 'ends': time(s.expiresAt), 'token hash': `${s.tokenHash.slice(0, 12)}...` })));
    console.log(`${list.length} active sign-in(s)`);
  } else {
    let data;
    try {
      data = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'], issuer: 'merawall' });
      console.log(`1. Signature   correct: made by this backend for ${data.aud} ${data.sub}, valid until ${time(data.exp * 1000)}`);
    } catch (err) {
      console.log(`1. Signature   REFUSED: ${err.message}`);
    }
    if (data) {
      const tokenHash = hash(data.jti);
      const session = await Session.findOne({ tokenHash, audience: data.aud, subject: data.sub }).lean();
      console.log(`2. Hash of ID  ${tokenHash}`);
      console.log(`3. Database    ${session ? `FOUND: signed in ${time(session.createdAt)}` : 'NOT FOUND: signed out or blocked'}`);
      console.log(`\nResult: the backend ${session ? 'accepts' : 'refuses'} this token.`);
    }
  }
} finally {
  await disconnectDb();
}
