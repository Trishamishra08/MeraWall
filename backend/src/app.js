import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { AUDIENCE } from '@merawall/shared';
import { isDbReady } from './config/db.js';
import { env } from './config/env.js';
import { notFound } from './core/errors.js';
import { errorHandler } from './core/http.js';
import { requireAudience } from './core/tokens.js';
import { otpRoutes } from './modules/auth/auth.routes.js';
import { contentRoutes } from './modules/content/content.routes.js';
import { ownerLeadRoutes } from './modules/leads/lead.owner.routes.js';
import { notificationRoutes } from './modules/notifications/notification.routes.js';
import { findOrCreateOwner, getOwner, toOwnerView } from './modules/owners/owner.service.js';
import { ownerRoutes } from './modules/owners/owner.routes.js';
import { advertiserApi, staffApi } from './modules/platform/platform.routes.js';
import { publicRoutes } from './modules/public/public.routes.js';
import { ownerPaymentRoutes } from './modules/payments/payment.routes.js';

/** Routes for the Owner App: every one needs a token issued to an owner. */
function ownerApi() {
  const router = express.Router();
  router.use(requireAudience(AUDIENCE.OWNER));
  // A token outlives a deleted account, so the owner is looked up every time.
  router.use(async (req, _res, next) => {
    await getOwner(req.userId);
    next();
  });
  router.use('/profile', ownerRoutes());
  router.use('/walls', ownerLeadRoutes());
  router.use('/notifications', notificationRoutes());
  router.use('/payments', ownerPaymentRoutes());
  return router;
}

async function signInOwner(mobile) {
  const owner = await findOrCreateOwner(mobile);
  return { id: owner.id, user: toOwnerView(owner) };
}

export function createApp() {
  const app = express();
  app.set('trust proxy', env.trustProxy);
  app.disable('x-powered-by');
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.corsOrigins }));
  // Far above normal use, also for an office behind one address. Sign-in and enquiries have their own, tighter limits.
  app.use('/api', rateLimit({
    windowMs: 60_000, limit: 1000, standardHeaders: true, legacyHeaders: false,
    message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many requests. Please wait a minute.' } },
  }));
  // The panels read their own requests, because photos make them larger.
  app.use('/api/v1/admin', staffApi('admin'));
  app.use('/api/v1/super-admin', staffApi('super-admin'));
  app.use('/api/v1/owner/profile/photo', express.json({ limit: '1mb' }));
  app.use(express.json({ limit: '100kb' }));

  if (env.storageDriver === 'local') app.use('/media', express.static(env.uploadDir, { index: false, maxAge: '7d', immutable: true }));

  app.get('/api/v1/health', (_req, res) => res.status(isDbReady() ? 200 : 503).json({ ok: isDbReady() }));
  app.use('/api/v1/content', contentRoutes());
  app.use('/api/v1/owner/auth', otpRoutes({ audience: AUDIENCE.OWNER, signIn: signInOwner }));
  app.use('/api/v1/owner', ownerApi());
  app.use('/api/v1/public', publicRoutes());
  app.use('/api/v1/advertiser', advertiserApi());

  app.use((_req, _res, next) => next(notFound('Route not found')));
  app.use(errorHandler);
  return app;
}
