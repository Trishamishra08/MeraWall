import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { createPlatform } from '@merawall/platform';
import { nextNumber } from '../../core/counter.js';
import { badRequest } from '../../core/errors.js';
import { storage } from '../../integrations/storage.js';
import { Enquiry } from '../enquiries/enquiry.model.js';
import { Lead } from '../leads/lead.model.js';
import { sniff } from '../media/media.service.js';
import { Notification } from '../notifications/notification.model.js';
import { Owner } from '../owners/owner.model.js';
import { Payment } from '../payments/payment.model.js';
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

const store = {
  async find(name, filter, { limit = 0 } = {}) {
    return (await MODELS[name].find(toDb(filter)).sort({ createdAt: -1, _id: -1 }).limit(limit).lean()).map(fromDb);
  },
  one: async (name, filter) => fromDb(await MODELS[name].findOne(toDb(filter)).lean()),
  insert: async (name, doc) => fromDb((await MODELS[name].create(toDb(doc))).toObject()),
  /** Atomic: only a record that still matches the filter is changed. */
  update: async (name, filter, { set, push }) =>
    fromDb(await MODELS[name].findOneAndUpdate(toDb(filter), { ...(set && { $set: set }), ...(push && { $push: push }) }, { returnDocument: 'after', runValidators: true }).lean()),
  updateAll: (name, filter, set) => MODELS[name].updateMany(toDb(filter), { $set: set }),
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
