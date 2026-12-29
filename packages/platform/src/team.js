import { PERMISSION as P, ROLE_POLICY, accountSchema, branchSchema, enquiryUpdateSchema, manageableRoles, newStaffSchema, staffSchema } from '@merawall/shared';
import { leadScope, parse, refuse } from './core.js';
import { branchFor } from './leads.js';

export const staffView = (s) => ({ staffId: s.staffId, name: s.name, email: s.email, mobile: s.mobile ?? '', role: s.role, branchId: s.branchId ?? '', active: s.active, createdAt: s.createdAt });

async function checkEmail(store, email, staffId) {
  const twin = await store.one('staff', { email });
  if (twin && twin.staffId !== staffId) refuse(409, 'This email already belongs to a staff member', { email: 'Already in use' });
}

/** A staff member changes the own name, email, mobile or password. */
export async function changeAccount(ctx, actor, body, sessionId) {
  const { store } = ctx;
  const { currentPassword, newPassword, ...v } = parse(accountSchema, body);
  const signInChanges = Boolean(newPassword) || v.email !== actor.email;
  // Someone who finds an open screen must not be able to take the account over.
  if (signInChanges && !(await store.checkPassword(currentPassword, actor.passwordHash))) refuse(400, 'Your current password is not correct', { currentPassword: 'Not correct' });
  await checkEmail(store, v.email, actor.staffId);
  const staff = await store.update('staff', { staffId: actor.staffId }, { set: { ...v, ...(newPassword && { passwordHash: await store.hashPassword(newPassword) }) } });
  if (signInChanges) await store.endSessions('staff', actor.staffId, sessionId);
  await ctx.log(actor, newPassword ? 'Changed own password' : 'Changed own account', v.name);
  return staff;
}

export function teamRoutes(ctx) {
  const { store } = ctx;

  async function checkStaff(actor, body, schema) {
    const { password, ...v } = parse(schema, body);
    if (!manageableRoles(actor.role).includes(v.role)) refuse(403, 'Your role cannot give this role', { role: 'Not allowed for your role' });
    if (!['BRANCH_MANAGER', 'FIELD_EXECUTIVE'].includes(v.role)) v.branchId = '';
    if (v.branchId && !(await store.one('branches', { branchId: v.branchId }))) refuse(400, 'Choose a branch', { branchId: 'Choose a branch' });
    if (password) v.passwordHash = await store.hashPassword(password);
    return v;
  }
  async function saveBranch(actor, v, branchId) {
    const others = (await store.find('branches', {})).filter((b) => b.branchId !== branchId);
    if (others.some((b) => b.name.toLowerCase() === v.name.toLowerCase())) refuse(409, 'A branch with this name exists', { name: 'This name is in use' });
    const taken = v.districts.find((d) => others.some((b) => b.active && b.districts.some((x) => x.toLowerCase() === d.toLowerCase())));
    if (taken) refuse(409, `${taken} already belongs to another branch`, { districts: `${taken} already belongs to another branch` });
    const branch = branchId
      ? (await store.update('branches', { branchId }, { set: v })) ?? refuse(404, 'Branch not found')
      : await store.insert('branches', { branchId: `BR-${await store.next('branch')}`, ...v });
    // Walls that had no branch until now.
    for (const lead of (await store.find('leads', {})).filter((l) => !l.branchId)) {
      if (branchFor([branch], lead.address)) await store.update('leads', { leadId: lead.leadId }, { set: { branchId: branch.branchId } });
    }
    await ctx.log(actor, branchId ? 'Changed branch' : 'Added branch', branch.name);
    return branch;
  }

  return [
    ['GET', '/staff', P.STAFF_MANAGE, async ({ actor }) => {
      const [staff, leads] = await Promise.all([store.find('staff', {}), store.find('leads', {})]);
      const roles = manageableRoles(actor.role);
      return staff.map((s) => ({ ...staffView(s), assigned: leads.filter((l) => l.assignedTo === s.staffId).length, editable: roles.includes(s.role) }));
    }],
    ['POST', '/staff', P.STAFF_MANAGE, async ({ actor, body }) => {
      const v = await checkStaff(actor, body, newStaffSchema);
      await checkEmail(store, v.email);
      const staff = await store.insert('staff', { staffId: `ST-${await store.next('staff')}`, ...v });
      await ctx.log(actor, 'Added staff', v.name, v.role);
      return staffView(staff);
    }],
    ['PUT', '/staff/:id', P.STAFF_MANAGE, async ({ actor, params, body }) => {
      const before = await store.one('staff', { staffId: params.id });
      if (!before) refuse(404, 'Staff member not found');
      if (!manageableRoles(actor.role).includes(before.role)) refuse(403, 'Your role cannot change this person');
      const v = await checkStaff(actor, body, staffSchema);
      const signInChanges = Boolean(v.passwordHash) || v.email !== before.email;
      if (before.staffId === actor.staffId && signInChanges) refuse(409, 'Change your own email and password in My Account');
      if (before.staffId === actor.staffId && (v.role !== before.role || !v.active)) refuse(409, 'You cannot change your own role or switch yourself off');
      await checkEmail(store, v.email, params.id);
      const staff = await store.update('staff', { staffId: params.id }, { set: v });
      // New sign-in details may mean a new person: sign in again.
      if (!v.active || signInChanges) await store.endSessions('staff', params.id);
      // Leads must never sit with someone who can no longer work on them.
      if (!v.active || v.role !== 'FIELD_EXECUTIVE' || v.branchId !== before.branchId) await store.updateAll('leads', { assignedTo: params.id }, { assignedTo: '' });
      await ctx.log(actor, v.active ? 'Changed staff' : 'Switched off staff', v.name, v.role);
      return staffView(staff);
    }],
    ['GET', '/branches', P.LEAD_ASSIGN, async ({ actor }) => {
      const [branches, staff, leads] = await Promise.all([store.find('branches', {}), store.find('staff', { active: true }), store.find('leads', {})]);
      return branches.filter((b) => ROLE_POLICY[actor.role].scope === 'ALL' || b.branchId === actor.branchId).map((b) => ({
        branchId: b.branchId, name: b.name, city: b.city, districts: b.districts, active: b.active,
        managers: staff.filter((s) => s.branchId === b.branchId && s.role === 'BRANCH_MANAGER').map((s) => s.name),
        executives: staff.filter((s) => s.branchId === b.branchId && s.role === 'FIELD_EXECUTIVE').length, walls: leads.filter((l) => l.branchId === b.branchId).length,
      }));
    }],
    ['POST', '/branches', P.BRANCH_MANAGE, async ({ actor, body }) => saveBranch(actor, parse(branchSchema, body))],
    ['PUT', '/branches/:id', P.BRANCH_MANAGE, async ({ actor, params, body }) => saveBranch(actor, parse(branchSchema, body), params.id)],

    ['GET', '/advertisers', P.ADVERTISER_MANAGE, async () => {
      const [advertisers, bookings] = await Promise.all([store.find('advertisers', {}), store.find('bookings', {})]);
      return advertisers.filter((a) => !a.deletedAt).map((a) => ({
        advertiserId: a.advertiserId, name: a.name, company: a.company, mobile: a.mobile, whatsapp: a.whatsapp, city: a.city, gstin: a.gstin ?? '', active: a.active !== false, createdAt: a.createdAt,
        bookings: bookings.filter((b) => b.advertiserId === a.advertiserId).map((b) => ({ bookingId: b.bookingId, status: b.status })),
      }));
    }],
    ['POST', '/advertisers/:id/active', P.ADVERTISER_MANAGE, async ({ actor, params, body }) => {
      const active = body?.active === true;
      const a = await store.one('advertisers', { advertiserId: params.id });
      if (!a || a.deletedAt) refuse(404, 'Advertiser not found');
      await store.update('advertisers', { advertiserId: params.id }, { set: { active } });
      if (!active) await store.endSessions('advertiser', params.id);
      await ctx.log(actor, active ? 'Allowed advertiser' : 'Blocked advertiser', a.company || a.mobile);
      return { active };
    }],

    ['GET', '/enquiries', P.ENQUIRY_MANAGE, ({ actor }) => enquiries(ctx, actor)],
    ['POST', '/enquiries/:id', P.ENQUIRY_MANAGE, async ({ actor, params, body }) => {
      const v = parse(enquiryUpdateSchema, body);
      if (!(await enquiries(ctx, actor)).some((e) => e.enquiryId === params.id)) refuse(404, 'Enquiry not found');
      await store.update('enquiries', { enquiryId: params.id }, { set: { ...v, handledBy: actor.name } });
      await ctx.log(actor, `Enquiry ${v.status.toLowerCase()}`, params.id, v.note);
      return enquiries(ctx, actor);
    }],
  ];
}

/** General messages go to Admin; a branch manager sees enquiries about the branch's walls. */
export async function enquiries(ctx, actor) {
  const list = (await ctx.store.find('enquiries', {})).map((e) => ({
    enquiryId: e.enquiryId, type: e.type, name: e.name, mobile: e.mobile, company: e.company ?? '', city: e.city ?? '', wallId: e.wallId ?? '', message: e.message,
    status: e.status ?? 'NEW', note: e.note ?? '', handledBy: e.handledBy ?? '', createdAt: e.createdAt,
  }));
  const scope = leadScope(actor);
  if (!Object.keys(scope).length) return list;
  const walls = new Set((await ctx.store.find('leads', scope)).map((l) => l.leadId));
  return list.filter((e) => walls.has(e.wallId));
}
