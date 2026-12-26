import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { PUBLIC_LISTS, PUBLIC_STATUSES, enquirySchema, publicWallFields } from '@merawall/shared';
import { notFound } from '../../core/errors.js';
import { parse } from '../../core/http.js';
import { createEnquiry } from '../enquiries/enquiry.service.js';
import { Lead } from '../leads/lead.model.js';
import { toMediaView } from '../media/media.service.js';

const toPublicView = (lead) => ({
  ...publicWallFields(lead),
  photos: lead.media.filter((m) => m.kind === 'photo').map(toMediaView).map(({ slot, url }) => ({ slot, url })),
});

/** Open to everyone. Returns only listed walls, without any owner details. */
export function publicRoutes() {
  const router = Router();
  router.get('/walls', async (req, res) => {
    const statuses = Object.hasOwn(PUBLIC_LISTS, String(req.query.list)) ? PUBLIC_LISTS[req.query.list] : PUBLIC_STATUSES;
    res.json((await Lead.find({ status: { $in: statuses }, published: { $ne: false } }).sort({ createdAt: -1 }).limit(200)).map(toPublicView));
  });
  router.get('/walls/:wallId', async (req, res) => {
    const lead = await Lead.findOne({ leadId: req.params.wallId, status: { $in: PUBLIC_STATUSES }, published: { $ne: false } });
    if (!lead) throw notFound('This wall is not listed');
    res.json(toPublicView(lead));
  });
  const limiter = rateLimit({
    windowMs: 15 * 60_000, limit: 10, standardHeaders: true, legacyHeaders: false,
    message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many messages. Please wait 15 minutes or call us.' } },
  });
  router.post('/enquiries', limiter, async (req, res) => {
    res.status(201).json(await createEnquiry(parse(enquirySchema, req.body)));
  });
  return router;
}
