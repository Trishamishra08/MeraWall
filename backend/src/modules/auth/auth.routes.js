import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requestOtpSchema, verifyOtpSchema } from '@merawall/shared';
import { parse } from '../../core/http.js';
import { endSession, endSessions, listSessions, requireAudience, startSession } from '../../core/tokens.js';
import { checkOtp, requestOtp } from './auth.service.js';

const limiter = (limit) => rateLimit({
  windowMs: 15 * 60_000,
  limit,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many tries. Please wait 15 minutes.' } },
});

/**
 * OTP sign-in for one audience. `signIn(mobile)` returns { id, user }.
 * `before(mobile)` may refuse a number before any OTP is sent.
 */
export function authRoutes({ audience, signIn, before = () => {} }) {
  const router = Router();
  router.post('/otp/request', limiter(20), async (req, res) => {
    const { mobile } = parse(requestOtpSchema, req.body);
    await before(mobile);
    res.json(await requestOtp(mobile, audience));
  });
  router.post('/otp/verify', limiter(40), async (req, res) => {
    const { mobile, otp } = parse(verifyOtpSchema, req.body);
    await checkOtp(mobile, otp, audience);
    const { id, user } = await signIn(mobile);
    res.json({ token: await startSession(id, audience, req.get('user-agent')), user });
  });
  router.get('/sessions', requireAudience(audience), async (req, res) => {
    res.json(await listSessions(audience, req.userId, req.sessionId));
  });
  router.post('/logout', requireAudience(audience), async (req, res) => {
    await endSession(req.sessionId);
    res.status(204).end();
  });
  router.post('/logout-all', requireAudience(audience), async (req, res) => {
    await endSessions(audience, req.userId);
    res.status(204).end();
  });
  return router;
}
