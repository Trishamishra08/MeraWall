/** Closing an account, as Google Play and the App Store require. Money and booking records stay, without the person's details. */
import { LEAD_STATUS as S, OPEN_BOOKINGS, BOOKING_STATUS as B, RUNNING_BOOKINGS, ownPhotoSchema } from '@merawall/shared';
import { bookingService } from './bookings.js';
import { parse, refuse } from './core.js';

const GONE = 'Deleted account';

/** Photos left behind are only wasted space, so trouble here never stops the deletion. */
const dropPhotos = (store, keys) => store.removeMedia(keys.filter(Boolean)).catch((err) => console.error('Photos not removed', err));

/** Sets or removes the owner's profile picture. The old one is deleted. */
export async function setOwnerPhoto({ store }, ownerId, body) {
  const { photo } = parse(ownPhotoSchema, body);
  const before = await store.one('owners', { id: ownerId });
  const owner = await store.update('owners', { id: ownerId }, { set: { photo: photo ? await store.savePhoto(photo) : '' } });
  await dropPhotos(store, [before?.photo]);
  return owner;
}

export async function closeAdvertiser(ctx, actor) {
  const { store } = ctx;
  const service = bookingService(ctx);
  const { advertiserId } = actor;
  if (await store.one('bookings', { advertiserId, status: { $in: RUNNING_BOOKINGS } })) refuse(409, 'You have a confirmed booking. Please contact us to close it before deleting your account.');
  if (await store.one('invoices', { advertiserId, status: { $in: ['PENDING', 'REFUND_DUE'] } })) refuse(409, 'A payment or refund is still open. Please contact us before deleting your account.');

  // Older staff alerts name the company.
  const all = await store.find('bookings', { advertiserId });
  await store.remove('alerts', { link: { $in: all.map((b) => `/bookings/${b.bookingId}`) } });
  for (const booking of all.filter((b) => OPEN_BOOKINGS.includes(b.status))) {
    await service.cancel(booking, GONE, 'The advertiser deleted the account.');
    const lead = await store.one('leads', { leadId: booking.leadId });
    if (lead) await ctx.alert(await ctx.staffFor({ ...lead, assignedTo: null }), { type: 'BOOKING_CANCELLED', title: 'Request cancelled', body: `${booking.bookingId} was cancelled because the advertiser deleted the account.`, link: `/bookings/${booking.bookingId}` });
  }
  for (const { bookingId, history } of await store.find('bookings', { advertiserId })) {
    await store.update('bookings', { bookingId }, { set: { message: '', history: history.map((h) => (h.by === actor.name ? { ...h, by: GONE } : h)) } });
  }
  // The mobile number is freed, so the same person can join again with a new, empty account.
  await store.update('advertisers', { advertiserId }, {
    set: { mobile: `deleted-${advertiserId}`, name: GONE, company: GONE, whatsapp: '', city: '', gstin: '', saved: [], active: false, deletedAt: ctx.now() },
  });
  await store.endSessions('advertiser', advertiserId);
  await store.remove('alerts', { to: `advertiser:${advertiserId}` });
  await ctx.log({ name: 'Advertiser' }, 'Deleted own account', advertiserId);
  return null;
}

export async function closeOwner(ctx, ownerId) {
  const { store } = ctx;
  const service = bookingService(ctx);
  const leads = await store.find('leads', { ownerId });
  if (leads.some((l) => l.status === S.BOOKED || l.status === S.ACTIVE)) refuse(409, 'One of your walls is booked. Please contact us before deleting your account.');
  if (await store.one('payments', { ownerId, status: 'PENDING' })) refuse(409, 'A rent payment is still due to you. Please contact us before deleting your account.');

  // Older staff alerts name the owner.
  await store.remove('alerts', { link: { $in: leads.map((l) => `/leads/${l.leadId}`) } });
  // First take every wall off the market. Only applies if nobody booked it meanwhile.
  for (const lead of leads.filter((l) => l.status !== S.REJECTED)) {
    const closed = await store.update('leads', { leadId: lead.leadId, status: lead.status }, {
      set: { status: S.REJECTED, published: false, rejectionReason: 'The owner deleted the account.' }, push: { history: { status: S.REJECTED, at: ctx.now(), by: GONE } },
    });
    if (!closed) refuse(409, 'One of your walls has just changed. Please try again.');
    for (const booking of await store.find('bookings', { leadId: lead.leadId, status: { $in: OPEN_BOOKINGS } })) {
      const declined = await service.step(booking, B.DECLINED, { by: GONE, set: { closeReason: 'This wall is no longer offered.' } }).catch(() => null);
      if (declined) await service.tell(declined, 'Wall no longer available', `${lead.leadId} is no longer offered. Please choose another wall.`);
    }
    if (lead.agreement) await ctx.alert(await ctx.staffFor(lead), { type: 'OWNER_LEFT', title: 'Owner deleted account', body: `${lead.leadId} was taken off the list because its owner deleted the account.`, link: `/leads/${lead.leadId}` });
  }
  for (const lead of leads) {
    // Bookings and payments only exist after an agreement, so any other wall can go completely.
    if (lead.agreement) {
      await store.update('leads', { leadId: lead.leadId }, {
        set: {
          contact: { name: GONE, mobile: '-', whatsapp: '-' }, address: { ...lead.address, line: '-' }, media: [], visit: null, remarks: [],
          location: { lat: Number(lead.location.lat.toFixed(1)), lng: Number(lead.location.lng.toFixed(1)) },
        },
      });
    } else await store.remove('leads', { leadId: lead.leadId });
    await dropPhotos(store, [...lead.media.map((m) => m.key), ...(lead.visit?.photos ?? [])]);
  }
  await store.remove('notifications', { ownerId });
  await dropPhotos(store, [(await store.one('owners', { id: ownerId }))?.photo]);
  await store.remove('owners', { id: ownerId });
  await store.endSessions('owner', ownerId);
  await ctx.log({ name: 'Owner' }, 'Deleted own account', '', `${leads.length} walls`);
  return null;
}
