import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { AUDIENCE } from '@merawall/shared';
import { env } from './config/env.js';
import { notFound } from './core/errors.js';
import { errorHandler } from './core/http.js';
import { requireAudience } from './core/tokens.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { contentRoutes } from './modules/content/content.routes.js';
import { ownerLeadRoutes } from './modules/leads/lead.owner.routes.js';
import { notificationRoutes } from './modules/notifications/notification.routes.js';
import { findOrCreateOwner, toOwnerView } from './modules/owners/owner.service.js';
import { ownerRoutes } from './modules/owners/owner.routes.js';
import { advertiserApi, staffApi } from './modules/platform/platform.routes.js';
import { publicRoutes } from './modules/public/public.routes.js';
import { ownerPaymentRoutes } from './modules/payments/payment.routes.js';

/** Routes for the Owner App: every one needs a token issued to an owner. */
function ownerApi() {
  const router = express.Router();
  router.use(requireAudience(AUDIENCE.OWNER));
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
  // The panels read their own requests, because photos make them larger.
  app.use('/api/v1/admin', staffApi('admin'));
  app.use('/api/v1/super-admin', staffApi('super-admin'));
  app.use(express.json({ limit: '100kb' }));

  if (env.storageDriver === 'local') app.use('/media', express.static(env.uploadDir, { index: false, maxAge: '7d', immutable: true }));

  app.get('/api/v1/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/v1/content', contentRoutes());
  app.use('/api/v1/owner/auth', authRoutes({ audience: AUDIENCE.OWNER, signIn: signInOwner }));
  app.use('/api/v1/owner', ownerApi());
  app.use('/api/v1/public', publicRoutes());
  app.use('/api/v1/advertiser', advertiserApi());

  app.use((_req, _res, next) => next(notFound('Route not found')));
  app.use(errorHandler);
  return app;
}
