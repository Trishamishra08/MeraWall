import {
  BOOKING_META, BOOKING_STATUS as B, LEAD_STATUS as S, OPEN_BOOKINGS, PERMISSION as P, bookingRequestSchema, buildBookingTimeline, can, isListed,
  officeBookingSchema, photoSchema, quoteSchema, reasonSchema,
} from '@merawall/shared';
import { leadScope, parse, refuse } from './core.js';
import { firstRent, moveLead, ownerRent } from './leads.js';

const mediumFits = (lead, medium) => lead.adMedium === 'BOTH' || lead.adMedium === medium;
/** A day of slack, because India is ahead of the server clock. */
const inPast = (day) => Date.parse(day) < Date.now() - 2 * 86_400_000;

export function endDate(startDate, months) {
  const [y, m, d] = startDate.split('-').map(Number);
  // Last day of the target month when the start day does not exist there.
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10);
}

export function bookingService(ctx) {
  const { store } = ctx;

  async function step(booking, to, { by, set = {} }) {
    if (!BOOKING_META[booking.status].next.includes(to)) refuse(409, `This booking is already ${BOOKING_META[booking.status].label.toLowerCase()}`);
    const updated = await store.update('bookings', { bookingId: booking.bookingId, status: booking.status }, { set: { status: to, ...set }, push: { history: { status: to, at: ctx.now(), by } } });
    return updated ?? refuse(409, 'This booking was changed by someone else. Please reload.');
  }
  const tell = (booking, title, body) => ctx.alert([`advertiser:${booking.advertiserId}`], { type: booking.status, title, body, link: `/bookings/${booking.bookingId}` });
  const leadOf = async (booking) => (await store.one('leads', { leadId: booking.leadId })) ?? refuse(404, 'Wall not found');

  /** Reserves the wall first: only one booking can ever win it. */
  async function confirm(booking, by) {
    const lead = await leadOf(booking);
    if (lead.status !== S.AVAILABLE) refuse(409, 'Sorry, this wall has just been booked by someone else');
    const booked = await moveLead(ctx, lead, S.BOOKED, { by, set: { bookingId: booking.bookingId } });
    let updated;
    try {
      updated = await step(booking, B.CONFIRMED, { by });
    } catch (err) {
      await store.update('leads', { leadId: lead.leadId, bookingId: booking.bookingId }, { set: { status: S.AVAILABLE, bookingId: '' }, push: { history: { status: S.AVAILABLE, at: ctx.now(), by } } });
      throw err;
    }
    await store.insert('invoices', {
      invoiceId: `INV-A${await store.next('invoice')}`, bookingId: booking.bookingId, advertiserId: booking.advertiserId, leadId: lead.leadId,
      amount: updated.pricePerMonth * updated.months, status: 'PENDING', reference: '',
    });
    for (const other of await store.find('bookings', { leadId: lead.leadId, status: { $in: OPEN_BOOKINGS } })) {
      const closed = await step(other, B.DECLINED, { by, set: { closeReason: 'Another advertiser booked this wall first.' } }).catch(() => null);
      if (closed) await tell(closed, 'Wall no longer available', `${lead.leadId} was booked by another advertiser. Please choose another wall.`);
    }
    return { booking: updated, lead: booked };
  }

  async function cancel(booking, by, reason) {
    const updated = await step(booking, B.CANCELLED, { by, set: { closeReason: reason } });
    if (booking.status === B.CONFIRMED) {
      await moveLead(ctx, await leadOf(booking), S.AVAILABLE, { by, set: { bookingId: '' } });
      const invoice = await store.one('invoices', { bookingId: booking.bookingId });
      if (invoice) await store.update('invoices', { invoiceId: invoice.invoiceId }, { set: { status: invoice.status === 'PAID' ? 'REFUND_DUE' : 'CANCELLED' } });
    }
    return updated;
  }

  const wallMini = (lead) => ({
    wallId: lead.leadId, wallType: lead.wallType, facing: lead.facing, city: lead.address.city, state: lead.address.state,
    size: lead.size, cover: store.mediaUrl(lead.media.find((m) => m.slot === 'front')?.key),
  });
  /** What the advertiser may see. No owner details and no owner rent. */
  const view = (b, lead, invoice) => ({
    bookingId: b.bookingId, status: b.status, adMedium: b.adMedium, startDate: b.startDate, endDate: endDate(b.startDate, b.months), months: b.months, message: b.message,
    pricePerMonth: b.pricePerMonth ?? null, total: b.pricePerMonth ? b.pricePerMonth * b.months : null, quoteNote: b.quoteNote ?? '', closeReason: b.closeReason ?? '',
    proof: b.proofKey ? store.mediaUrl(b.proofKey) : null, createdAt: b.createdAt, timeline: buildBookingTimeline(b.history), wall: wallMini(lead),
    invoice: invoice ? { invoiceId: invoice.invoiceId, status: invoice.status, amount: invoice.amount, paidAt: invoice.paidAt ?? null } : null,
  });

  return { step, tell, leadOf, confirm, cancel, view };
}

const byKey = (list, key) => new Map(list.map((x) => [x[key], x]));

export function staffBookingRoutes(ctx) {
  const { store } = ctx;
  const service = bookingService(ctx);
  const manages = (actor) => can(actor.role, P.BOOKING_MANAGE);

  async function load(actor, filter = {}) {
    const [leads, bookings, invoices, advertisers, settings] = await Promise.all([
      store.find('leads', leadScope(actor)), store.find('bookings', filter), store.find('invoices', {}), store.find('advertisers', {}), ctx.settings(),
    ]);
    const [leadBy, invoiceBy, advertiserBy] = [byKey(leads, 'leadId'), byKey(invoices, 'bookingId'), byKey(advertisers, 'advertiserId')];
    return bookings.filter((b) => leadBy.has(b.leadId)).map((b) => {
      const lead = leadBy.get(b.leadId);
      const { company, name, mobile, whatsapp, city } = advertiserBy.get(b.advertiserId) ?? {};
      const full = {
        ...service.view(b, lead, invoiceBy.get(b.bookingId)), source: b.source ?? 'APP',
        advertiser: { company, name, mobile, whatsapp, city }, ownerRent: ownerRent(lead), suggestedPrice: Math.round(ownerRent(lead) * (1 + settings.markupPercent / 100)),
        canPost: b.status === B.CONFIRMED,
      };
      if (manages(actor)) return full;
      // A field executive only needs to know what to put on which wall.
      return { ...full, advertiser: { company }, ownerRent: null, suggestedPrice: null, pricePerMonth: null, total: null, invoice: null, quoteNote: '', message: '' };
    });
  }
  const show = async (actor, bookingId) => (await load(actor, { bookingId }))[0] ?? refuse(404, 'Booking not found');
  async function get(actor, bookingId) {
    await show(actor, bookingId);
    return store.one('bookings', { bookingId });
  }

  return [
    ['GET', '/bookings', P.LEAD_READ, async ({ actor }) => {
      const all = await load(actor);
      return manages(actor) ? all : all.filter((b) => [B.CONFIRMED, B.ACTIVE].includes(b.status));
    }],
    ['GET', '/bookings/:id', P.LEAD_READ, ({ actor, params }) => show(actor, params.id)],
    ['POST', '/bookings', P.BOOKING_MANAGE, async ({ actor, body }) => {
      const v = parse(officeBookingSchema, body);
      const lead = await store.one('leads', { leadId: v.wallId, ...leadScope(actor) });
      if (!lead || lead.status !== S.AVAILABLE) refuse(400, 'This wall is not available', { wallId: 'This wall is not available' });
      if (!mediumFits(lead, v.adMedium)) refuse(400, 'This wall does not suit that kind of advertisement', { adMedium: 'Not suitable for this wall' });
      const advertiser = (await store.one('advertisers', { mobile: v.mobile })) ?? await store.insert('advertisers', {
        advertiserId: `AD-${await store.next('advertiser')}`, mobile: v.mobile, name: v.name, company: v.company, whatsapp: v.mobile, city: lead.address.city, gstin: '', active: true, saved: [],
      });
      const at = ctx.now();
      const booking = await store.insert('bookings', {
        bookingId: `BK-${await store.next('booking')}`, leadId: lead.leadId, advertiserId: advertiser.advertiserId, adMedium: v.adMedium, startDate: v.startDate, months: v.months,
        message: '', pricePerMonth: v.pricePerMonth, status: B.QUOTED, source: 'OFFICE', history: [{ status: B.REQUESTED, at, by: actor.name }, { status: B.QUOTED, at, by: actor.name }],
      });
      try {
        await service.confirm(booking, actor.name);
      } catch (err) {
        await service.step(booking, B.CANCELLED, { by: actor.name, set: { closeReason: 'The wall was taken before this booking was saved.' } }).catch(() => {});
        throw err;
      }
      await ctx.log(actor, 'Created booking', booking.bookingId, `${v.company}, ${lead.leadId}`);
      await service.tell({ ...booking, status: B.CONFIRMED }, 'Booking confirmed', `${lead.leadId} is reserved for you.`);
      return show(actor, booking.bookingId);
    }],
    ['POST', '/bookings/:id/quote', P.BOOKING_MANAGE, async ({ actor, params, body }) => {
      const booking = await get(actor, params.id);
      const { note, ...v } = parse(quoteSchema, body);
      const lead = await service.leadOf(booking);
      if (lead.status !== S.AVAILABLE) refuse(409, 'This wall is no longer available. Decline this request.');
      const updated = await service.step(booking, B.QUOTED, { by: actor.name, set: { ...v, quoteNote: note } });
      await ctx.log(actor, 'Sent price', booking.bookingId, `₹${v.pricePerMonth} per month, ${v.months} months`);
      await service.tell(updated, 'Price received', `The price for ${booking.leadId} is ready. Please check and confirm.`);
      return show(actor, params.id);
    }],
    ['POST', '/bookings/:id/decline', P.BOOKING_MANAGE, async ({ actor, params, body }) => {
      const booking = await get(actor, params.id);
      const { reason } = parse(reasonSchema, body);
      const updated = await service.step(booking, B.DECLINED, { by: actor.name, set: { closeReason: reason } });
      await ctx.log(actor, 'Declined booking', booking.bookingId, reason);
      await service.tell(updated, 'Request declined', `${booking.leadId}: ${reason}`);
      return show(actor, params.id);
    }],
    ['POST', '/bookings/:id/cancel', P.BOOKING_MANAGE, async ({ actor, params, body }) => {
      const booking = await get(actor, params.id);
      const { reason } = parse(reasonSchema, body);
      const updated = await service.cancel(booking, actor.name, reason);
      await ctx.log(actor, 'Cancelled booking', booking.bookingId, reason);
      await service.tell(updated, 'Booking cancelled', `${booking.leadId}: ${reason}`);
      return show(actor, params.id);
    }],
    // Field executives post advertisements too, on walls assigned to them.
    ['POST', '/bookings/:id/post', P.LEAD_VERIFY, async ({ actor, params, body }) => {
      const booking = await get(actor, params.id);
      if (booking.status !== B.CONFIRMED) refuse(409, 'Only a confirmed booking can go live');
      const photo = parse(photoSchema, body?.photo);
      const { paymentBeforePosting } = await ctx.settings();
      const invoice = await store.one('invoices', { bookingId: booking.bookingId });
      if (paymentBeforePosting && invoice?.status !== 'PAID') refuse(409, 'The advertiser has not paid yet. The advertisement can go up after payment.');
      const proofKey = await store.savePhoto(photo);
      const updated = await service.step(booking, B.ACTIVE, { by: actor.name, set: { proofKey } });
      const lead = await moveLead(ctx, await service.leadOf(booking), S.ACTIVE, { by: actor.name });
      await firstRent(ctx, lead);
      await ctx.log(actor, 'Posted advertisement', booking.bookingId, booking.leadId);
      await service.tell(updated, 'Your advertisement is live', `See the photo of your advertisement on ${booking.leadId}.`);
      return show(actor, params.id);
    }],
    ['POST', '/bookings/:id/complete', P.BOOKING_MANAGE, async ({ actor, params }) => {
      const booking = await get(actor, params.id);
      const updated = await service.step(booking, B.COMPLETED, { by: actor.name });
      await moveLead(ctx, await service.leadOf(booking), S.AVAILABLE, { by: actor.name, set: { bookingId: '' } });
      await ctx.log(actor, 'Completed booking', booking.bookingId, booking.leadId);
      await service.tell(updated, 'Booking completed', `Your booking of ${booking.leadId} has ended. Thank you.`);
      return show(actor, params.id);
    }],
  ];
}

export function advertiserBookingRoutes(ctx) {
  const { store } = ctx;
  const service = bookingService(ctx);
  const mine = async (actor, filter = {}) => {
    const bookings = await store.find('bookings', { ...filter, advertiserId: actor.advertiserId });
    const [leads, invoices] = await Promise.all([
      store.find('leads', { leadId: { $in: bookings.map((b) => b.leadId) } }), store.find('invoices', { advertiserId: actor.advertiserId }),
    ]);
    const [leadBy, invoiceBy] = [byKey(leads, 'leadId'), byKey(invoices, 'bookingId')];
    return bookings.filter((b) => leadBy.has(b.leadId)).map((b) => service.view(b, leadBy.get(b.leadId), invoiceBy.get(b.bookingId)));
  };
  const show = async (actor, bookingId) => (await mine(actor, { bookingId }))[0] ?? refuse(404, 'Booking not found');
  async function get(actor, bookingId) {
    return (await store.one('bookings', { bookingId, advertiserId: actor.advertiserId })) ?? refuse(404, 'Booking not found');
  }

  return [
    ['GET', '/bookings', null, ({ actor }) => mine(actor)],
    ['GET', '/bookings/:id', null, ({ actor, params }) => show(actor, params.id)],
    ['POST', '/bookings', null, async ({ actor, body }) => {
      const v = parse(bookingRequestSchema, body);
      const settings = await ctx.settings();
      if (!settings.bookingOpen) refuse(409, 'New booking requests are paused. Please call us.');
      if (!actor.company) refuse(400, 'Please complete your profile first');
      if (inPast(v.startDate)) refuse(400, 'Choose a start date from today', { startDate: 'Choose a date from today' });
      if (v.months < settings.minBookingMonths) refuse(400, `The shortest booking is ${settings.minBookingMonths} months`, { months: `At least ${settings.minBookingMonths} months` });
      const lead = await store.one('leads', { leadId: v.wallId });
      if (!lead || lead.status !== S.AVAILABLE || !isListed(lead)) refuse(409, 'This wall is no longer available');
      if (!mediumFits(lead, v.adMedium)) refuse(400, 'This wall does not suit that kind of advertisement', { adMedium: 'Not suitable for this wall' });
      if (await store.one('bookings', { leadId: lead.leadId, advertiserId: actor.advertiserId, status: { $in: OPEN_BOOKINGS } })) refuse(409, 'You already have an open request for this wall. See My Bookings.');
      const { wallId, ...rest } = v;
      const booking = await store.insert('bookings', {
        ...rest, bookingId: `BK-${await store.next('booking')}`, leadId: wallId, advertiserId: actor.advertiserId, status: B.REQUESTED, source: 'APP',
        history: [{ status: B.REQUESTED, at: ctx.now(), by: actor.name }],
      });
      await ctx.alert(await ctx.staffFor({ ...lead, assignedTo: null }), { type: 'NEW_BOOKING', title: 'New booking request', body: `${actor.company} wants ${wallId}. Please send the price.`, link: `/bookings/${booking.bookingId}` });
      return show(actor, booking.bookingId);
    }],
    ['POST', '/bookings/:id/accept', null, async ({ actor, params }) => {
      const booking = await get(actor, params.id);
      if (booking.status !== B.QUOTED) refuse(409, 'There is no price waiting for your answer');
      const { lead } = await service.confirm(booking, actor.name);
      await ctx.alert(await ctx.staffFor(lead), { type: 'BOOKING_CONFIRMED', title: 'Booking confirmed', body: `${actor.company} accepted the price for ${lead.leadId}.`, link: `/bookings/${booking.bookingId}` });
      return show(actor, params.id);
    }],
    ['POST', '/bookings/:id/cancel', null, async ({ actor, params, body }) => {
      const booking = await get(actor, params.id);
      if (!OPEN_BOOKINGS.includes(booking.status)) refuse(409, 'This booking is confirmed. Please contact us to cancel it.');
      const { reason } = parse(reasonSchema, body);
      await service.cancel(booking, actor.name, reason);
      await ctx.alert(await ctx.staffFor({ ...(await service.leadOf(booking)), assignedTo: null }), { type: 'BOOKING_CANCELLED', title: 'Request cancelled', body: `${actor.company} cancelled ${booking.bookingId}: ${reason}`, link: `/bookings/${booking.bookingId}` });
      return show(actor, params.id);
    }],
  ];
}
