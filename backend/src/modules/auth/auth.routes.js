import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { loginSchema, requestOtpSchema, verifyOtpSchema } from '@merawall/shared';
import { parse } from '../../core/http.js';
import { endSession, endSessions, listSessions, requireAudience, startSession } from '../../core/tokens.js';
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
  return router.use(sessionRoutes(audience));
}

/** Email and password sign-in for staff. `signIn(email, password)` returns { id, user } or refuses. */
export function passwordRoutes({ audience, signIn }) {
  const router = Router();
  router.post('/login', limiter(40), async (req, res) => {
    const { email, password } = parse(loginSchema, req.body);
    const { id, user } = await limitLogin(email, () => signIn(email, password));
    res.json({ token: await startSession(id, audience, req.get('user-agent')), user });
  });
  return router.use(sessionRoutes(audience));
}

function sessionRoutes(audience) {
  const router = Router();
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
