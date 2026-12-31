import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { createPlatform } from '@merawall/platform';
import { AUDIENCE } from '@merawall/shared';
import { nextNumber } from '../../core/counter.js';
import { badRequest } from '../../core/errors.js';
import { checkPassword, hashPassword } from '../../core/passwords.js';
import { endSessions } from '../../core/tokens.js';
import { storage } from '../../integrations/storage.js';
import { Enquiry } from '../enquiries/enquiry.model.js';
import { Lead } from '../leads/lead.model.js';
import { sniff } from '../media/media.service.js';
import { Notification } from '../notifications/notification.model.js';
import { Owner } from '../owners/owner.model.js';
import { Payment } from '../payments/payment.model.js';
import { push } from '../push/push.service.js';
import { Activity, Advertiser, Alert, Booking, Branch, Content, Invoice, Staff } from './models.js';

const MODELS = {
  leads: Lead, owners: Owner, payments: Payment, notifications: Notification, enquiries: Enquiry,
  staff: Staff, branches: Branch, advertisers: Advertiser, bookings: Booking, invoices: Invoice, alerts: Alert, activity: Activity, content: Content,
};

/** Platform names -> database names. A malformed id simply matches nothing. */
function toDb({ id, ownerId, ...rest }) {
  if (id !== undefined) rest._id = mongoose.isValidObjectId(id) ? id : null;
  if (ownerId !== undefined) rest.owner = ownerId;
  return rest;
}
/** Plain JSON values only: dates become ISO text, exactly as in demo mode. */
function fromDb(doc) {
  if (!doc) return null;
  const { _id, __v, owner, ...rest } = JSON.parse(JSON.stringify(doc));
  return { id: _id, ...(owner && { ownerId: owner }), ...rest };
}

/** Everything that is shown under the bell is also sent to the person's devices. */
function announce(name, doc) {
  if (name === 'alerts') push(...doc.to.split(':'), doc); // 'staff:ST-1' or 'advertiser:AD-1'
  if (name === 'notifications') push(AUDIENCE.OWNER, doc.ownerId, doc);
}

const store = {
  async find(name, filter, { limit = 0 } = {}) {
    return (await MODELS[name].find(toDb(filter)).sort({ createdAt: -1, _id: -1 }).limit(limit).lean()).map(fromDb);
  },
  /** One page, newest first, with the number of all matches. */
  async page(name, filter, { skip, limit }) {
    const where = toDb(filter);
    const [items, total] = await Promise.all([MODELS[name].find(where).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(), MODELS[name].countDocuments(where)]);
    return { items: items.map(fromDb), total };
  },
  /** How often each value of a field occurs, most frequent first. */
  countBy: (name, filter, field) => MODELS[name].aggregate([
    { $match: toDb(filter) }, { $group: { _id: `$${field}`, count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }, { $project: { _id: 0, value: '$_id', count: 1 } },
  ]),
  one: async (name, filter) => fromDb(await MODELS[name].findOne(toDb(filter)).lean()),
  async insert(name, doc) {
    const saved = fromDb((await MODELS[name].create(toDb(doc))).toObject());
    announce(name, saved);
    return saved;
  },
  /** Atomic: only a record that still matches the filter is changed. */
  update: async (name, filter, { set, push }) =>
    fromDb(await MODELS[name].findOneAndUpdate(toDb(filter), { ...(set && { $set: set }), ...(push && { $push: push }) }, { returnDocument: 'after', runValidators: true }).lean()),
  updateAll: (name, filter, set) => MODELS[name].updateMany(toDb(filter), { $set: set }),
  remove: (name, filter) => MODELS[name].deleteMany(toDb(filter)),
  removeMedia: (keys) => Promise.all(keys.map((key) => storage.remove(key))),
  endSessions,
  hashPassword,
  checkPassword,
  next: nextNumber,
  mediaUrl: (key) => (key ? storage.publicUrl(key) : null),
  async savePhoto(dataUrl) {
    const bytes = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
    const type = sniff(bytes);
    if (type?.kind !== 'photo') throw badRequest('Use a JPG, PNG or WebP photo');
    const temp = path.join(os.tmpdir(), `merawall-${randomUUID()}`);
    await fs.writeFile(temp, bytes);
    return storage.save(temp, `${randomUUID()}.${type.ext}`);
  },
};

export const platform = createPlatform(store);
export const platformStore = store;
