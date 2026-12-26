import { Router } from 'express';
import { createLeadSchema } from '@merawall/shared';
import { badRequest } from '../../core/errors.js';
import { parse } from '../../core/http.js';
import { discardTemp, wallUpload } from '../media/media.service.js';
import { getOwnerLead, listOwnerLeads, ownerSummary, submitLead } from './lead.service.js';
import { toOwnerLeadView } from './lead.view.js';

function readPayload(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    throw badRequest('Wall details are missing');
  }
}

export function ownerLeadRoutes() {
  const router = Router();
  router.get('/', async (req, res) => res.json((await listOwnerLeads(req.userId)).map(toOwnerLeadView)));
  router.get('/summary', async (req, res) => res.json(await ownerSummary(req.userId)));
  router.get('/:leadId', async (req, res) => res.json(toOwnerLeadView(await getOwnerLead(req.userId, req.params.leadId))));
  // multipart/form-data: `data` (JSON) + front, road, side, video files
  router.post('/', wallUpload, async (req, res) => {
    try {
      const input = parse(createLeadSchema, readPayload(req.body?.data));
      res.status(201).json(toOwnerLeadView(await submitLead(req.userId, input, req.files)));
    } finally {
      await discardTemp(req.files);
    }
  });
  return router;
}
