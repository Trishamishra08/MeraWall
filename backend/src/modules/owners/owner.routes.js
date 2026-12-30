import { Router } from 'express';
import { updateOwnerSchema } from '@merawall/shared';
import { parse } from '../../core/http.js';
import { platform } from '../platform/platform.js';
import { getOwner, toOwnerView, updateOwner } from './owner.service.js';

export function ownerRoutes() {
  const router = Router();
  router.get('/', async (req, res) => res.json(toOwnerView(await getOwner(req.userId))));
  router.put('/', async (req, res) => {
    res.json(toOwnerView(await updateOwner(req.userId, parse(updateOwnerSchema, req.body))));
  });
  router.put('/photo', async (req, res) => {
    await platform.setOwnerPhoto(req.userId, req.body);
    res.json(toOwnerView(await getOwner(req.userId)));
  });
  router.delete('/', async (req, res) => {
    await platform.closeOwner(req.userId);
    res.status(204).end();
  });
  return router;
}
