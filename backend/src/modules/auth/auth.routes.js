import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { loginSchema, pushTokenSchema, requestOtpSchema, verifyOtpSchema } from '@merawall/shared';
import { parse } from '../../core/http.js';
import { endSession, endSessions, listSessions, requireAudience, startSession } from '../../core/tokens.js';
import { savePushToken } from '../push/push.service.js';
import { checkOtp, limitLogin, requestOtp } from './auth.service.js';

const limiter = (limit) => rateLimit({
  windowMs: 15 * 60_000,
  limit,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many tries. Please wait 15 minutes.' } },
});

/** OTP sign-in for owners and advertisers. `signIn(mobile)` returns { id, user }. */
export function otpRoutes({ audience, signIn }) {
  const router = Router();
  router.post('/otp/request', limiter(20), async (req, res) => {
    const { mobile } = parse(requestOtpSchema, req.body);
    res.json(await requestOtp(mobile, audience));
  });
  router.post('/otp/verify', limiter(40), async (req, res) => {
    const { mobile, otp } = parse(verifyOtpSchema, req.body);
    await checkOtp(mobile, otp, audience);
    const { id, user } = await signIn(mobile);
    res.json({ token: await startSession(id, audience, req.get('user-agent')), user });
  });
  return router.use(sessionRoutes(audience, audience));
}

/** Email and password sign-in for the staff of one panel. `signIn(email, password)` returns { id, user } or refuses. */
export function passwordRoutes({ audience, panel, signIn }) {
  const router = Router();
  router.post('/login', limiter(40), async (req, res) => {
    const { email, password } = parse(loginSchema, req.body);
    const { id, user } = await limitLogin(email, () => signIn(email, password));
    res.json({ token: await startSession(id, audience, req.get('user-agent')), user });
  });
  return router.use(sessionRoutes(audience, panel));
}

function sessionRoutes(audience, area) {
  const router = Router();
  router.get('/sessions', requireAudience(audience), async (req, res) => {
    res.json(await listSessions(audience, req.userId, req.sessionId));
  });
  router.put('/push-token', requireAudience(audience), async (req, res) => {
    const input = parse(pushTokenSchema, req.body);
    await savePushToken({ audience, area, subject: req.userId, session: req.sessionId, expiresAt: req.sessionEndsAt, device: (req.get('user-agent') ?? '').slice(0, 200) }, input);
    res.status(204).end();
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
