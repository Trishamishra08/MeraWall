import { LEAD_STATUS as S, advertiserProfileSchema, isListed, publicWallFields } from '@merawall/shared';
import { parse, refuse } from './core.js';

export const advertiserView = (a) => ({
  id: a.advertiserId, mobile: a.mobile, name: a.name, company: a.company, whatsapp: a.whatsapp || a.mobile, city: a.city, gstin: a.gstin ?? '', createdAt: a.createdAt,
});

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
    ['GET', '/walls', null, async ({ actor }) => (await store.find('leads', { status: S.AVAILABLE })).filter(isListed).map((l) => wallView(l, actor))],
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
