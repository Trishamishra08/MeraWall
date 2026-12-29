import { LEAD_STATUS as S, WALL_TYPES, advertiserProfileSchema, isListed, publicWallFields, wallSearchSchema } from '@merawall/shared';
import { closeAdvertiser } from './account.js';
import { parse, refuse } from './core.js';

export const advertiserView = (a) => ({
  id: a.advertiserId, mobile: a.mobile, name: a.name, company: a.company, whatsapp: a.whatsapp || a.mobile, city: a.city, gstin: a.gstin ?? '', createdAt: a.createdAt,
});

const LISTED = { status: S.AVAILABLE, published: { $ne: false } };
const literal = (word) => new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

/** Search and filters of the wall list, as a store filter. Every word must be found somewhere. */
function wallFilter({ q, city, wallType, adMedium, facing, minArea, maxArea, saved }, actor) {
  const area = { ...(minArea !== undefined && { $gte: minArea }), ...(maxArea !== undefined && { $lte: maxArea }) };
  const typesNamed = (word) => Object.keys(WALL_TYPES).filter((t) => WALL_TYPES[t].toLowerCase().includes(word.toLowerCase()));
  const words = (q ?? '').split(/\s+/).filter(Boolean).map((word) => ({
    $or: [...['leadId', 'address.city', 'address.district', 'address.state'].map((field) => ({ [field]: literal(word) })), { wallType: { $in: typesNamed(word) } }],
  }));
  return {
    ...LISTED, ...(city && { 'address.city': city }), ...(wallType && { wallType }), ...(facing && { facing }),
    ...(adMedium && { adMedium: { $in: [adMedium, 'BOTH'] } }), ...(Object.keys(area).length && { 'size.areaSqFt': area }),
    ...(saved && { leadId: { $in: actor.saved ?? [] } }), ...(words.length && { $and: words }),
  };
}

export function advertiserRoutes(ctx) {
  const { store } = ctx;
  const wallView = (lead, actor) => ({
    ...publicWallFields(lead), saved: (actor.saved ?? []).includes(lead.leadId),
    photos: lead.media.filter((m) => m.kind === 'photo').map((m) => ({ slot: m.slot, url: store.mediaUrl(m.key) })),
  });
  const listed = async (leadId) => {
    const lead = await store.one('leads', { leadId });
    return lead && isListed(lead) ? lead : refuse(404, 'This wall is not listed');
  };
  return [
    ['GET', '/profile', null, ({ actor }) => advertiserView(actor)],
    ['PUT', '/profile', null, async ({ actor, body }) => advertiserView(await store.update('advertisers', { advertiserId: actor.advertiserId }, { set: parse(advertiserProfileSchema, body) }))],
    ['DELETE', '/profile', null, ({ actor }) => closeAdvertiser(ctx, actor)],
    // With ?page= the answer is one page, for the mobile app. Without it, the whole list, for the web app.
    ['GET', '/walls', null, async ({ actor, query }) => {
      if (query.page === undefined) return (await store.find('leads', LISTED)).map((l) => wallView(l, actor));
      const { page, limit, ...search } = parse(wallSearchSchema, query);
      const { items, total } = await store.page('leads', wallFilter(search, actor), { skip: (page - 1) * limit, limit });
      return { items: items.map((l) => wallView(l, actor)), page, limit, total, hasMore: page * limit < total };
    }],
    ['GET', '/cities', null, async () => (await store.countBy('leads', LISTED, 'address.city')).map(({ value, count }) => ({ city: value, walls: count }))],
    ['GET', '/walls/:id', null, async ({ actor, params }) => wallView(await listed(params.id), actor)],
    ['POST', '/walls/:id/save', null, async ({ actor, params, body }) => {
      await listed(params.id);
      const rest = (actor.saved ?? []).filter((id) => id !== params.id);
      const saved = body?.saved === true ? [...rest, params.id].slice(-100) : rest;
      await store.update('advertisers', { advertiserId: actor.advertiserId }, { set: { saved } });
      return { saved: saved.includes(params.id) };
    }],
    ['GET', '/settings', null, async () => {
      const { minBookingMonths, bookingOpen } = await ctx.settings();
      return { minBookingMonths, bookingOpen };
    }],
  ];
}
