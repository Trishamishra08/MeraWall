import { Router } from 'express';
import { updateOwnerSchema } from '@merawall/shared';
import { parse } from '../../core/http.js';
import { getOwner, toOwnerView, updateOwner } from './owner.service.js';

export function ownerRoutes() {
  const router = Router();
  router.get('/', async (req, res) => res.json(toOwnerView(await getOwner(req.userId))));
  router.put('/', async (req, res) => {
    res.json(toOwnerView(await updateOwner(req.userId, parse(updateOwnerSchema, req.body))));
  });
  return router;
}
