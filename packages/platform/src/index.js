/**
 * Business rules for staff and advertisers, written once.
 * `store` is where records live: MongoDB in the backend, browser storage in demo mode.
 */
import { ROLE_POLICY, can } from '@merawall/shared';
import { closeOwner, setOwnerPhoto } from './account.js';
import { advertiserRoutes, advertiserView } from './advertiser.js';
import { advertiserBookingRoutes, staffBookingRoutes } from './bookings.js';
import { alertRoutes, createContext, createRouter, refuse } from './core.js';
import { leadRoutes, leadSubmitted, moveLead } from './leads.js';
import { paymentRoutes } from './money.js';
import { readContent, readSettings, siteRoutes } from './site.js';
import { changeAccount, staffView, teamRoutes } from './team.js';

export { Refusal } from './core.js';
export { branchFor } from './leads.js';

export function createPlatform(store) {
  const ctx = createContext(store);
  ctx.settings = () => readSettings(store);

  const staffProfile = async (s) => ({ ...staffView(s), branch: (await ctx.names()).branch(s.branchId)?.name ?? '' });
  const areas = {
    staff: createRouter([
      ['GET', '/profile', null, ({ actor }) => staffProfile(actor)],
      ['PUT', '/profile', null, async ({ actor, body, sessionId }) => staffProfile(await changeAccount(ctx, actor, body, sessionId))],
      ...[leadRoutes, staffBookingRoutes, paymentRoutes, teamRoutes, siteRoutes, alertRoutes('staff')].flatMap((make) => make(ctx)),
    ]),
    advertiser: createRouter([advertiserRoutes, advertiserBookingRoutes, alertRoutes('advertiser')].flatMap((make) => make(ctx))),
  };

  async function answer(area, actor, { method, path, query = {}, body, sessionId }) {
    const route = areas[area](method, path);
    if (!route) refuse(404, 'Route not found');
    if (route.permission && !can(actor.role, route.permission)) refuse(403, 'Your role cannot do this');
    return (await route.handler({ actor, params: route.params, query, body, sessionId })) ?? null;
  }

  /** Checked on every request, so switching someone off works at once. `panel` is 'admin' or 'super-admin'. */
  async function staffActor(filter, panel) {
    const staff = await store.one('staff', { ...filter, active: true });
    return staff && ROLE_POLICY[staff.role].panel === panel ? staff : null;
  }

  return {
    content: () => readContent(store),
    settings: ctx.settings,
    closeOwner: (ownerId) => closeOwner(ctx, ownerId),
    setOwnerPhoto: (ownerId, body) => setOwnerPhoto(ctx, ownerId, body),
    leadSubmitted: (leadId) => leadSubmitted(ctx, leadId),
    async enquiryReceived(enquiry) {
      const lead = enquiry.wallId ? await store.one('leads', { leadId: enquiry.wallId }) : {};
      await ctx.alert(await ctx.staffFor({ branchId: lead.branchId }), { type: 'NEW_ENQUIRY', title: 'New enquiry', body: `${enquiry.name}${enquiry.wallId ? ` asked about ${enquiry.wallId}` : ' sent a message'}.`, link: '/enquiries' });
    },
    /** For scripts, not for people: no role check, but the lifecycle still applies. */
    async changeLeadStatus(leadId, to, { by, reason } = {}) {
      const lead = await store.one('leads', { leadId });
      if (!lead) refuse(404, 'Lead not found');
      return moveLead(ctx, lead, to, { by, reason });
    },

    async signInStaff(email, password, panel) {
      const staff = await store.one('staff', { email, active: true });
      // One answer for a wrong email and a wrong password, so nobody can find out who works here.
      if (!(await store.checkPassword(password, staff?.passwordHash))) refuse(400, 'Email or password is not correct');
      if (ROLE_POLICY[staff.role].panel !== panel) refuse(403, panel === 'admin' ? 'Please sign in on the Super Admin Panel.' : 'This account is not a Super Admin. Please use the Admin Panel.');
      return { id: staff.staffId, user: await staffProfile(staff) };
    },
    async signInAdvertiser(mobile) {
      const found = (await store.one('advertisers', { mobile })) ?? await store.insert('advertisers', {
        advertiserId: `AD-${await store.next('advertiser')}`, mobile, name: '', company: '', whatsapp: mobile, city: '', gstin: '', active: true, saved: [],
      });
      if (found.active === false) refuse(403, 'This account is blocked. Please contact Mera Wall.');
      return { id: found.advertiserId, user: advertiserView(found) };
    },

    async staff(staffId, panel, request) {
      const actor = await staffActor({ staffId }, panel);
      if (!actor) refuse(401, 'Please sign in again');
      return answer('staff', actor, request);
    },
    async advertiser(advertiserId, request) {
      const actor = await store.one('advertisers', { advertiserId });
      if (!actor || actor.active === false) refuse(401, 'Please sign in again');
      return answer('advertiser', actor, request);
    },
  };
}
