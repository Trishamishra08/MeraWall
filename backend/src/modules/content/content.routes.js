import { Router } from 'express';
import { toAdvertiserAppContent, toOwnerAppContent, toWebsiteContent } from '@merawall/shared';
import { platform } from '../platform/platform.js';

/** What the CMS saved, or the built-in text until then. */
export function contentRoutes() {
  const router = Router();
  router.get('/owner-app', async (_req, res) => res.json(toOwnerAppContent(await platform.content())));
  router.get('/website', async (_req, res) => res.json(toWebsiteContent(await platform.content())));
  router.get('/advertiser-app', async (_req, res) => res.json(toAdvertiserAppContent(await platform.content())));
  return router;
}
