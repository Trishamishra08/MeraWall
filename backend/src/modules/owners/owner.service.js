import { unauthorized } from '../../core/errors.js';
import { storage } from '../../integrations/storage.js';
import { Owner } from './owner.model.js';

export const toOwnerView = (o) => ({
  id: o.id, mobile: o.mobile, name: o.name, whatsapp: o.whatsapp, city: o.city, location: o.location ?? null, photo: o.photo ? storage.publicUrl(o.photo) : '', createdAt: o.createdAt,
});

export const findOrCreateOwner = (mobile) =>
  Owner.findOneAndUpdate({ mobile }, { $setOnInsert: { mobile, whatsapp: mobile } }, { upsert: true, returnDocument: 'after' });

export async function getOwner(id) {
  const owner = await Owner.findById(id);
  if (!owner) throw unauthorized();
  return owner;
}

export async function updateOwner(id, { name, whatsapp, city, location }) {
  const owner = await Owner.findByIdAndUpdate(id, { name, whatsapp, city, location }, { returnDocument: 'after' });
  if (!owner) throw unauthorized();
  return owner;
}

/** First registration fills an empty profile; it never overwrites one the owner has set. */
export async function fillEmptyProfile(owner, { name, city }) {
  if (owner.name) return;
  await Owner.updateOne({ _id: owner._id, name: '' }, { name, city });
}
