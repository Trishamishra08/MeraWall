import express, { Router } from 'express';
import { AUDIENCE } from '@merawall/shared';
import { requireAudience } from '../../core/tokens.js';
import { authRoutes } from '../auth/auth.routes.js';
import { platform } from './platform.js';

const forward = (call) => async (req, res) => {
  const result = await call(req.userId, { method: req.method, path: req.path, query: req.query, body: req.body });
  if (result === null) return res.status(204).end();
  return res.json(result);
};

/** One panel: `panel` is 'admin' or 'super-admin'. Photos arrive inside the JSON, but only from signed-in staff. */
export function staffApi(panel) {
  const router = Router();
  router.use('/auth', express.json({ limit: '10kb' }), authRoutes({
    audience: AUDIENCE.STAFF, before: (mobile) => platform.staffSignInAllowed(mobile, panel), signIn: (mobile) => platform.signInStaff(mobile, panel),
  }));
  router.use(requireAudience(AUDIENCE.STAFF), express.json({ limit: '16mb' }), forward((id, request) => platform.staff(id, panel, request)));
  return router;
}

export function advertiserApi() {
  const router = Router();
  router.use('/auth', authRoutes({ audience: AUDIENCE.ADVERTISER, signIn: (mobile) => platform.signInAdvertiser(mobile) }));
  router.use(requireAudience(AUDIENCE.ADVERTISER), forward((id, request) => platform.advertiser(id, request)));
  return router;
}
