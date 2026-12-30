import {
  LEAD_STATUS as S, LEAD_STATUS_META, PERMISSION as P, PHOTO_SLOTS, STATUS_PERMISSION, agreementSchema, buildTimeline, can, canTransition,
  editLeadSchema, leadMessage, leadSearchSchema, monthlyRent, photoSchema, reasonSchema, remarkSchema, visitSchema,
} from '@merawall/shared';
import { leadScope, monthLabel, parse, refuse, searchFilter } from './core.js';

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
export const branchFor = (branches, address) =>
  branches.find((b) => b.active && b.districts.some((d) => same(d, address.district) || same(d, address.city)))?.branchId ?? '';

/** Distance between two GPS points in metres. */
function metresBetween(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(12_742_000 * Math.asin(Math.sqrt(h)));
}

/**
 * The one way a wall changes status, whoever asks: panel, booking or command line.
 * The update only applies if the status is still the one that was read.
 */
export async function moveLead(ctx, lead, to, { by, reason, set = {} }) {
  if (!canTransition(lead.status, to)) refuse(409, `${lead.status} cannot move to ${to}`);
  if (to === S.REJECTED && !reason) refuse(400, 'A reason is required to reject a lead', { reason: 'Reason is required' });
  const updated = await ctx.store.update('leads', { leadId: lead.leadId, status: lead.status }, {
    // Any step means somebody has taken it up, so the panel stops ringing.
    set: { status: to, awaitingAccept: false, ...(reason && { rejectionReason: reason }), ...set },
    push: { history: { status: to, at: ctx.now(), by } },
  });
  if (!updated) refuse(409, 'This wall was changed by someone else. Please reload.');
  await ctx.notifyOwner(updated.ownerId, leadMessage(updated));
  return updated;
}

export const ownerRent = (lead) => lead.agreement?.rentPerMonth ?? monthlyRent(lead.rent);

export async function addOwnerPayment(ctx, lead, { periodLabel, amount }) {
  if (await ctx.store.one('payments', { leadId: lead.leadId, periodLabel })) return null;
  const payment = await ctx.store.insert('payments', { ownerId: lead.ownerId, leadId: lead.leadId, amount, periodLabel, status: 'PENDING' });
  await ctx.notifyOwner(lead.ownerId, { type: 'PAYMENT_PENDING', title: 'Payment pending', body: `Rent for ${lead.leadId} (${periodLabel}) is due. Tap to see the invoice.`, paymentId: payment.id });
  return payment;
}
export const firstRent = (ctx, lead) => addOwnerPayment(ctx, lead, { periodLabel: monthLabel(ctx.now()), amount: ownerRent(lead) });

/** Runs after an owner's registration is saved: right branch, duplicate check, staff alert. */
export async function leadSubmitted(ctx, leadId) {
  const lead = await ctx.store.one('leads', { leadId });
  const [branches, others] = await Promise.all([ctx.store.find('branches', {}), ctx.store.find('leads', { 'contact.mobile': lead.contact.mobile })]);
  // Same mobile, PIN and dimensions is probably the same wall. Flagged for staff, never blocked.
  const twin = others.filter((o) => o.leadId !== leadId && o.createdAt <= lead.createdAt && o.status !== S.REJECTED && o.address.pincode === lead.address.pincode
    && o.size.lengthFt === lead.size.lengthFt && o.size.heightFt === lead.size.heightFt).at(-1);
  const updated = await ctx.store.update('leads', { leadId }, { set: { branchId: branchFor(branches, lead.address), ...(twin && { duplicateOf: twin.leadId }) } });
  await ctx.alert(await ctx.staffFor(updated), {
    type: 'NEW_LEAD', title: 'New wall lead', body: `${lead.contact.name} registered ${leadId} in ${lead.address.city}.`, link: `/leads/${leadId}`,
  });
  return updated;
}

/** Start or last moment of a day in India. */
const dayStart = (day) => new Date(`${day}T00:00:00.000+05:30`).toISOString();
const dayEnd = (day) => new Date(`${day}T23:59:59.999+05:30`).toISOString();

/** Search and filters of the lead list. The person's own scope is a separate condition, so no filter can widen it. */
function leadFilter({ q, status, city, district, from, to, assignedTo, branchId, published, duplicate }, actor) {
  const dates = { ...(from && { $gte: dayStart(from) }), ...(to && { $lte: dayEnd(to) }) };
  return {
    $and: [leadScope(actor), {
      ...(status && { status: { $in: status } }), ...(city && { 'address.city': city }), ...(district && { 'address.district': district }),
      ...(Object.keys(dates).length && { createdAt: dates }), ...(branchId && { branchId }),
      ...(assignedTo && { assignedTo: assignedTo === 'none' ? '' : assignedTo }),
      ...(published !== undefined && { published: published ? { $ne: false } : false }), ...(duplicate && { duplicateOf: { $nin: ['', null] } }),
    }, searchFilter(q, ['leadId', 'contact.name', 'contact.mobile', 'address.city', 'address.district', 'address.pincode'])],
  };
}

export function leadRoutes(ctx) {
  const { store } = ctx;
  const photo = (m) => ({ slot: m.slot, kind: m.kind, url: store.mediaUrl(m.key) });
  const cover = (lead) => store.mediaUrl(lead.media.find((m) => m.slot === 'front')?.key);

  const row = (lead, names) => ({
    leadId: lead.leadId, status: lead.status, owner: lead.contact.name, mobile: lead.contact.mobile, whatsapp: lead.contact.whatsapp,
    city: lead.address.city, district: lead.address.district, state: lead.address.state, wallType: lead.wallType, adMedium: lead.adMedium, facing: lead.facing,
    size: lead.size, rent: lead.rent, cover: cover(lead), location: lead.location, createdAt: lead.createdAt, visitAt: lead.visitAt ?? null,
    updatedAt: lead.history.at(-1).at, published: lead.published !== false, duplicateOf: lead.duplicateOf ?? null,
    assignedTo: names.person(lead.assignedTo), branch: names.branch(lead.branchId), lastRemark: lead.remarks?.at(-1)?.text ?? '',
  });

  const detail = (lead, names, actor) => ({
    ...row(lead, names),
    contact: lead.contact, address: lead.address, ownership: lead.ownership, media: lead.media.map(photo),
    timeline: buildTimeline(lead.history), history: lead.history, rejectionReason: lead.rejectionReason ?? null, remarks: [...(lead.remarks ?? [])].reverse(),
    awaitingAccept: lead.awaitingAccept === true && lead.status === S.NEW, accepted: lead.accepted ?? null,
    visit: lead.visit ? { ...lead.visit, photos: lead.visit.photos.map(store.mediaUrl) } : null, agreement: lead.agreement ?? null,
    // The panel offers exactly the steps this person may take.
    actions: LEAD_STATUS_META[lead.status].next.filter((s) => STATUS_PERMISSION[s] && can(actor.role, STATUS_PERMISSION[s])
      && !(lead.status === S.BOOKED || lead.status === S.ACTIVE)),
  });

  async function get(actor, leadId) {
    // Outside the person's scope looks exactly like a missing record.
    const lead = await store.one('leads', { leadId, ...leadScope(actor) });
    return lead ?? refuse(404, 'Wall not found');
  }
  const show = async (actor, leadId) => detail(await get(actor, leadId), await ctx.names(), actor);
  const change = async (actor, leadId, patch, action, info) => {
    await get(actor, leadId);
    await store.update('leads', { leadId }, patch);
    await ctx.log(actor, action, leadId, info);
    return store.one('leads', { leadId });
  };

  return [
    // With ?page= the answer is one page after search and filters. Without it, the whole list, as the panels use it.
    ['GET', '/leads', P.LEAD_READ, async ({ actor, query }) => {
      if (query.page !== undefined) {
        const { page, limit, ...search } = parse(leadSearchSchema, query);
        const [{ items, total }, names] = await Promise.all([store.page('leads', leadFilter(search, actor), { skip: (page - 1) * limit, limit }), ctx.names()]);
        return { items: items.map((l) => row(l, names)), page, limit, total, hasMore: page * limit < total };
      }
      const [leads, names] = await Promise.all([store.find('leads', leadScope(actor)), ctx.names()]);
      return leads.map((l) => row(l, names));
    }],
    // Oldest first: that owner has waited longest. Before /leads/:id, which would match it too.
    ['GET', '/leads/incoming', P.LEAD_ASSIGN, async ({ actor }) => {
      const leads = await store.find('leads', { awaitingAccept: true, status: S.NEW, ...leadScope(actor) });
      return leads.reverse().map((l) => ({ leadId: l.leadId, owner: l.contact.name, city: l.address.city, wallType: l.wallType, size: l.size, createdAt: l.createdAt }));
    }],
    ['GET', '/leads/:id', P.LEAD_READ, ({ actor, params }) => show(actor, params.id)],
    ['PUT', '/leads/:id', P.LEAD_EDIT, async ({ actor, params, body }) => {
      const v = parse(editLeadSchema, body);
      const before = await get(actor, params.id);
      await change(actor, params.id, {
        set: {
          contact: { ...before.contact, name: v.ownerName, whatsapp: v.whatsapp },
          address: { line: v.address, city: v.city, district: v.district, state: v.state, pincode: v.pincode },
          wallType: v.wallType, adMedium: v.adMedium, ownership: v.ownership, facing: v.facing,
          size: { lengthFt: v.lengthFt, heightFt: v.heightFt, areaSqFt: v.areaSqFt }, rent: { amount: v.rentAmount, period: v.rentPeriod },
        },
      }, 'Edited wall details');
      return show(actor, params.id);
    }],
    ['POST', '/leads/:id/remarks', P.LEAD_READ, async ({ actor, params, body }) => {
      const { text } = parse(remarkSchema, body);
      await change(actor, params.id, { push: { remarks: { at: ctx.now(), by: actor.name, text } } }, 'Added a remark', text);
      return show(actor, params.id);
    }],
    ['GET', '/leads/:id/assignees', P.LEAD_ASSIGN, async ({ actor, params }) => {
      const lead = await get(actor, params.id);
      const team = await store.find('staff', { active: true, role: 'FIELD_EXECUTIVE' });
      return team.filter((s) => s.branchId === lead.branchId).map(({ staffId, name }) => ({ staffId, name }));
    }],
    ['POST', '/leads/:id/assign', P.LEAD_ASSIGN, async ({ actor, params, body }) => {
      const lead = await get(actor, params.id);
      const person = await store.one('staff', { staffId: String(body?.staffId ?? ''), active: true, role: 'FIELD_EXECUTIVE' });
      if (!person || !lead.branchId || person.branchId !== lead.branchId) refuse(400, 'Choose a field executive from this wall\'s branch');
      const updated = await change(actor, params.id, { set: { assignedTo: person.staffId } }, 'Assigned lead', person.name);
      await ctx.alert([`staff:${person.staffId}`], { type: 'ASSIGNED', title: 'Wall assigned to you', body: `${updated.leadId} in ${updated.address.city}. Please contact the owner.`, link: `/leads/${updated.leadId}` });
      return show(actor, params.id);
    }],
    ['POST', '/leads/:id/branch', P.LEAD_ASSIGN, async ({ actor, params, body }) => {
      if (Object.keys(leadScope(actor)).length) refuse(403, 'Only an Admin can move a wall to another branch');
      const branch = await store.one('branches', { branchId: String(body?.branchId ?? ''), active: true });
      if (!branch) refuse(400, 'Choose a branch');
      await change(actor, params.id, { set: { branchId: branch.branchId, assignedTo: '' } }, 'Moved to branch', branch.name);
      return show(actor, params.id);
    }],
    ['POST', '/leads/:id/accept', P.LEAD_ASSIGN, async ({ actor, params }) => {
      const { leadId } = await get(actor, params.id);
      // Only one person can accept, even when two press at the same moment.
      const accepted = await store.update('leads', { leadId, awaitingAccept: true, status: S.NEW, ...leadScope(actor) }, { set: { awaitingAccept: false, accepted: { by: actor.name, at: ctx.now() } } });
      if (!accepted) {
        const now = await get(actor, leadId);
        refuse(409, now.accepted ? `${now.accepted.by} has already accepted this lead` : 'This lead is not waiting to be accepted');
      }
      await ctx.log(actor, 'Accepted lead', leadId);
      return show(actor, leadId);
    }],
    ['POST', '/leads/:id/status', P.LEAD_READ, async ({ actor, params, body }) => {
      const lead = await get(actor, params.id);
      const to = String(body?.status ?? '');
      if (to === S.BOOKED || to === S.ACTIVE || lead.status === S.BOOKED || lead.status === S.ACTIVE) refuse(409, 'This status changes from the wall\'s booking');
      if (!STATUS_PERMISSION[to]) refuse(400, 'Unknown status');
      if (!can(actor.role, STATUS_PERMISSION[to])) refuse(403, 'Your role cannot do this');
      if (!canTransition(lead.status, to)) refuse(409, `This wall cannot move from ${LEAD_STATUS_META[lead.status].label} to ${LEAD_STATUS_META[to].label}`);
      const set = {};
      let reason;
      if (to === S.REJECTED) ({ reason } = parse(reasonSchema, body));
      if (to === S.UNDER_VERIFICATION) refuse(400, 'Send the site visit report to move this wall to verification');
      if (to === S.SITE_VISIT_PENDING) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(body.visitAt ?? '')) refuse(400, 'Choose the visit date', { visitAt: 'Choose the visit date' });
        set.visitAt = body.visitAt;
      }
      if (to === S.AVAILABLE) set.agreement = { ...parse(agreementSchema, body.agreement), signedAt: ctx.now(), by: actor.name };
      await moveLead(ctx, lead, to, { by: actor.name, reason, set });
      await ctx.log(actor, `Moved to ${LEAD_STATUS_META[to].label}`, lead.leadId, reason);
      return show(actor, params.id);
    }],
    ['POST', '/leads/:id/visit', P.LEAD_VERIFY, async ({ actor, params, body }) => {
      const lead = await get(actor, params.id);
      if (lead.status !== S.SITE_VISIT_PENDING) refuse(409, 'A visit report can be sent only while a site visit is pending');
      const v = parse(visitSchema, body);
      const photos = [];
      for (const p of v.photos) photos.push(await store.savePhoto(p));
      const visit = { ...v, photos, distanceM: v.location ? metresBetween(v.location, lead.location) : null, at: ctx.now(), by: actor.name };
      const updated = await moveLead(ctx, lead, S.UNDER_VERIFICATION, { by: actor.name, set: { visit } });
      await ctx.log(actor, 'Sent site visit report', lead.leadId, v.note);
      await ctx.alert((await ctx.staffFor(updated)).filter((s) => s !== `staff:${actor.staffId}`), {
        type: 'VISIT_DONE', title: 'Visit report received', body: `${lead.leadId} is ready for your decision.`, link: `/leads/${lead.leadId}`,
      });
      return show(actor, params.id);
    }],
    ['POST', '/leads/:id/photos', P.LEAD_EDIT, async ({ actor, params, body }) => {
      const lead = await get(actor, params.id);
      const slot = PHOTO_SLOTS.find((s) => s.key === body?.slot);
      if (!slot) refuse(400, 'Choose which photo to replace');
      const key = await store.savePhoto(parse(photoSchema, body.photo));
      const media = lead.media.map((m) => (m.slot === slot.key ? { slot: m.slot, kind: 'photo', key } : m));
      await change(actor, params.id, { set: { media } }, 'Replaced photo', slot.label);
      return show(actor, params.id);
    }],
    ['POST', '/leads/:id/publish', P.INVENTORY_MANAGE, async ({ actor, params, body }) => {
      const published = body?.published === true;
      await change(actor, params.id, { set: { published } }, published ? 'Published wall' : 'Unpublished wall');
      return show(actor, params.id);
    }],
    ['GET', '/owners', P.LEAD_EDIT, async ({ actor }) => {
      const [leads, owners] = await Promise.all([store.find('leads', leadScope(actor)), store.find('owners', {})]);
      const byOwner = Map.groupBy(leads, (l) => l.ownerId);
      const all = !Object.keys(leadScope(actor)).length;
      return owners.filter((o) => all || byOwner.has(o.id)).map((o) => {
        const walls = byOwner.get(o.id) ?? [];
        return {
          id: o.id, name: o.name || walls[0]?.contact.name || '', mobile: o.mobile, whatsapp: o.whatsapp, city: o.city || walls[0]?.address.city || '', createdAt: o.createdAt,
          walls: walls.map((w) => ({ leadId: w.leadId, status: w.status })),
        };
      });
    }],
  ];
}
