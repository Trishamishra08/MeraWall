import { LEAD_STATUS, summarizeWalls } from '@merawall/shared';
import { nextNumber } from '../../core/counter.js';
import { conflict, notFound } from '../../core/errors.js';
import { inspectWallFiles, removeMedia, storeWallFiles } from '../media/media.service.js';
import { notifyLeadStatus } from '../notifications/notification.service.js';
import { fillEmptyProfile, getOwner } from '../owners/owner.service.js';
import { platform } from '../platform/platform.js';
import { Lead } from './lead.model.js';

export async function submitLead(ownerId, input, files) {
  const owner = await getOwner(ownerId);
  const already = await Lead.findOne({ owner: ownerId, clientRef: input.clientRef });
  if (already) return already;

  if (!(await platform.settings()).registrationOpen) throw conflict('New registrations are paused. Please call us.');
  const checked = await inspectWallFiles(files);
  const media = await storeWallFiles(checked);
  let lead;
  try {
    lead = await Lead.create({
      leadId: `MW-${await nextNumber('lead')}`,
      clientRef: input.clientRef,
      owner: ownerId,
      contact: { name: input.ownerName, mobile: owner.mobile, whatsapp: input.whatsapp },
      address: { line: input.address, city: input.city, district: input.district, state: input.state, pincode: input.pincode },
      location: input.location,
      wallType: input.wallType,
      adMedium: input.adMedium,
      ownership: input.ownership,
      facing: input.facing,
      size: { lengthFt: input.lengthFt, heightFt: input.heightFt, areaSqFt: input.areaSqFt },
      rent: { amount: input.rentAmount, period: input.rentPeriod },
      media,
      status: LEAD_STATUS.NEW,
      awaitingAccept: true,
      history: [{ status: LEAD_STATUS.NEW, at: new Date(), by: 'owner' }],
    });
  } catch (err) {
    await removeMedia(media);
    // The same submit arrived twice at once: return the one that won.
    const winner = err.code === 11000 && (await Lead.findOne({ owner: ownerId, clientRef: input.clientRef }));
    if (winner) return winner;
    throw err;
  }
  await fillEmptyProfile(owner, { name: input.ownerName, city: input.city });
  await notifyLeadStatus(lead);
  // The lead is saved. Trouble here must not make the owner submit again.
  await platform.leadSubmitted(lead.leadId).catch((err) => console.error('Lead follow-up failed', lead.leadId, err));
  return lead;
}

export const listOwnerLeads = (ownerId) => Lead.find({ owner: ownerId }).sort({ createdAt: -1 });

export async function getOwnerLead(ownerId, leadId) {
  // Filtering by owner means someone else's lead looks exactly like a missing one.
  const lead = await Lead.findOne({ owner: ownerId, leadId });
  if (!lead) throw notFound('Wall not found');
  return lead;
}

export async function ownerSummary(ownerId) {
  return summarizeWalls(await Lead.find({ owner: ownerId }).select('status rent'));
}

/** For scripts and tests. People change status through the panels. */
export const changeLeadStatus = (leadId, to, options) => platform.changeLeadStatus(leadId, to, options);
