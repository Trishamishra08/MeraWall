import {
  BOOKING_STATUS as B, DEFAULT_SETTINGS, LEAD_STATUS as S, PERMISSION as P, WEBSITE_CONTENT, can, contentSchema, photoSchema, settingsSchema, statusesInGroup,
} from '@merawall/shared';
import { leadScope, parse } from './core.js';
import { enquiries } from './team.js';

export async function readContent(store) {
  const saved = await store.one('content', { key: 'site' });
  const content = { ...WEBSITE_CONTENT, ...saved?.data };
  return { ...content, logo: store.mediaUrl(content.logo) ?? '', banner: { ...content.banner, image: store.mediaUrl(content.banner.image) ?? '' } };
}
export const readSettings = async (store) => ({ ...DEFAULT_SETTINGS, ...(await store.one('content', { key: 'settings' }))?.data });

async function saveDoc(store, key, data) {
  if (!(await store.update('content', { key }, { set: { data } }))) await store.insert('content', { key, data });
}

/** The day in India, whatever the server's own clock zone is. */
const dayOf = (iso) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

function countBy(leads, label) {
  const groups = Map.groupBy(leads, label);
  const count = (list, statuses) => list.filter((l) => statuses.includes(l.status)).length;
  return [...groups].map(([name, list]) => ({
    name, total: list.length, inReview: count(list, statusesInGroup('REVIEW')), approved: count(list, statusesInGroup('APPROVED')), rejected: count(list, [S.REJECTED]),
    booked: count(list, [S.BOOKED, S.ACTIVE]),
  }));
}

export function siteRoutes(ctx) {
  const { store } = ctx;
  return [
    ['GET', '/dashboard', P.LEAD_READ, async ({ actor }) => {
      const leads = await store.find('leads', leadScope(actor));
      const ids = new Set(leads.map((l) => l.leadId));
      const bookings = (await store.find('bookings', {})).filter((b) => ids.has(b.leadId));
      const count = (...statuses) => leads.filter((l) => statuses.includes(l.status)).length;
      const booking = (...statuses) => bookings.filter((b) => statuses.includes(b.status)).length;
      const money = can(actor.role, P.PAYMENT_MANAGE) ? await Promise.all([store.find('payments', { status: 'PENDING' }), store.find('invoices', { status: 'PENDING' })]) : null;
      const sum = (list) => list.reduce((t, x) => t + x.amount, 0);
      const names = await ctx.names();
      return {
        counts: {
          total: leads.length, new: count(S.NEW), contacted: count(S.CONTACTED), siteVisit: count(S.SITE_VISIT_PENDING), verification: count(S.UNDER_VERIFICATION),
          approved: count(...statusesInGroup('APPROVED')), agreement: count(S.AGREEMENT_PENDING), rejected: count(S.REJECTED), available: count(S.AVAILABLE), booked: count(S.BOOKED), active: count(S.ACTIVE),
        },
        tasks: {
          unassigned: can(actor.role, P.LEAD_ASSIGN) ? leads.filter((l) => !l.assignedTo && [S.NEW, S.CONTACTED, S.SITE_VISIT_PENDING].includes(l.status)).length : 0,
          toPrice: can(actor.role, P.BOOKING_MANAGE) ? booking(B.REQUESTED) : 0,
          toPost: booking(B.CONFIRMED),
          enquiries: can(actor.role, P.ENQUIRY_MANAGE) ? (await enquiries(ctx, actor)).filter((e) => e.status === 'NEW').length : 0,
        },
        money: money && { ownerDue: sum(money[0]), advertiserDue: sum(money[1]) },
        recent: leads.slice(0, 6).map((l) => ({ leadId: l.leadId, owner: l.contact.name, city: l.address.city, status: l.status, createdAt: l.createdAt })),
        branches: actor.role === 'SUPER_ADMIN' ? countBy(leads, (l) => names.branch(l.branchId)?.name ?? 'No branch') : null,
      };
    }],
    ['GET', '/reports', P.REPORT_READ, async ({ actor, query }) => {
      const day = /^\d{4}-\d{2}-\d{2}$/;
      const from = day.test(query.from) ? query.from : '0000';
      const to = day.test(query.to) ? query.to : '9999';
      const names = await ctx.names();
      const leads = (await store.find('leads', leadScope(actor))).filter((l) => dayOf(l.createdAt) >= from && dayOf(l.createdAt) <= to);
      const largest = (rows) => rows.sort((a, b) => b.total - a.total);
      const latest = (rows) => rows.sort((a, b) => b.name.localeCompare(a.name));
      return {
        total: leads.length,
        city: largest(countBy(leads, (l) => l.address.city)), district: largest(countBy(leads, (l) => l.address.district)),
        month: latest(countBy(leads, (l) => dayOf(l.createdAt).slice(0, 7))), day: latest(countBy(leads, (l) => dayOf(l.createdAt))),
        staff: largest(countBy(leads, (l) => names.person(l.assignedTo)?.name ?? 'Not assigned')), branch: largest(countBy(leads, (l) => names.branch(l.branchId)?.name ?? 'No branch')),
      };
    }],
    ['GET', '/activity', P.ACTIVITY_READ, async () => (await store.find('activity', {}, { limit: 500 })).map(({ id, at, by, role, action, target, detail }) => ({ id, at, by, role, action, target, detail }))],
    ['GET', '/content', P.CMS_MANAGE, () => readContent(store)],
    ['PUT', '/content', P.CMS_MANAGE, async ({ actor, body }) => {
      const v = parse(contentSchema, body);
      const now = (await store.one('content', { key: 'site' }))?.data;
      // New picture: store it. Same address as before: keep the stored one. Anything else is refused.
      const picture = async (value, kept) => {
        if (!value) return '';
        if (kept && value === store.mediaUrl(kept)) return kept;
        return store.savePhoto(parse(photoSchema, value));
      };
      const data = { ...v, logo: await picture(v.logo, now?.logo), banner: { ...v.banner, image: await picture(v.banner.image, now?.banner?.image) } };
      await saveDoc(store, 'site', data);
      await ctx.log(actor, 'Updated website content', 'Website');
      return readContent(store);
    }],
    ['GET', '/settings', P.BOOKING_MANAGE, () => readSettings(store)],
    ['PUT', '/settings', P.SETTINGS_MANAGE, async ({ actor, body }) => {
      await saveDoc(store, 'settings', parse(settingsSchema, body));
      await ctx.log(actor, 'Changed system settings', 'Settings');
      return readSettings(store);
    }],
  ];
}
