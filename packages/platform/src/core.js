import { ROLE_POLICY, fieldErrors } from '@merawall/shared';

/** An expected "no", with the HTTP status to answer. */
export class Refusal extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}
export const refuse = (status, message, fields) => { throw new Refusal(status, message, fields); };

export function parse(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (!result.success) refuse(400, 'Please check the highlighted details', fieldErrors(result.error));
  return result.data;
}

/** Free text search as a store filter: every word must be found in one of the fields. `more(word)` may add other tests. */
export function searchFilter(q, fields, more = () => []) {
  const words = (q ?? '').split(/\s+/).filter(Boolean);
  // Escaped, so what people type is searched as text and never runs as a pattern.
  const literal = (word) => new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return words.length ? { $and: words.map((word) => ({ $or: [...fields.map((field) => ({ [field]: literal(word) })), ...more(word)] })) } : {};
}

/** The records a staff member may touch, as a filter on leads. */
export function leadScope(actor) {
  const { scope } = ROLE_POLICY[actor.role];
  if (scope === 'ALL') return {};
  if (scope === 'BRANCH') return { branchId: actor.branchId || 'none' };
  return { assignedTo: actor.staffId };
}

/** Routes are [method, '/path/:id', permission or null, handler]. */
export function createRouter(routes) {
  const table = routes.map(([method, pattern, permission, handler]) => ({
    method, permission, handler, regex: new RegExp(`^${pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`),
  }));
  return (method, path) => {
    for (const route of table) {
      const match = route.method === method && path.match(route.regex);
      if (match) return { ...route, params: Object.fromEntries(Object.entries(match.groups ?? {}).map(([k, v]) => [k, decodeURIComponent(v)])) };
    }
    return null;
  };
}

export const monthLabel = (date) => new Date(date).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

/** Small helpers every module uses: activity history, alerts, settings, names. */
export function createContext(store) {
  const now = () => new Date().toISOString();
  return {
    store,
    now,
    log: (actor, action, target, detail = '') => store.insert('activity', { at: now(), byId: actor.staffId ?? '', by: actor.name, role: actor.role ?? '', action, target, detail }),
    async alert(to, { type, title, body, link }) {
      for (const person of new Set(to)) await store.insert('alerts', { to: person, type, title, body, link, read: false });
    },
    notifyOwner: (ownerId, message) => store.insert('notifications', { ownerId, ...message }),
    /** Staff who should hear about a wall: its field executive, its branch managers and every Admin. */
    async staffFor(lead) {
      const team = await store.find('staff', { active: true });
      return team.filter((s) => s.role === 'ADMIN' || s.staffId === lead.assignedTo || (s.role === 'BRANCH_MANAGER' && s.branchId && s.branchId === lead.branchId)).map((s) => `staff:${s.staffId}`);
    },
    async names() {
      const [staff, branches] = await Promise.all([store.find('staff', {}), store.find('branches', {})]);
      const people = new Map(staff.map((s) => [s.staffId, s.name]));
      const places = new Map(branches.map((b) => [b.branchId, b.name]));
      return {
        person: (id) => (id ? { staffId: id, name: people.get(id) ?? id } : null),
        branch: (id) => (id ? { branchId: id, name: places.get(id) ?? id } : null),
      };
    },
  };
}

export const alertRoutes = (audience) => {
  const mine = (actor) => ({ to: audience === 'staff' ? `staff:${actor.staffId}` : `advertiser:${actor.advertiserId}` });
  return (ctx) => [
    ['GET', '/notifications', null, async ({ actor }) => {
      const items = await ctx.store.find('alerts', mine(actor), { limit: 100 });
      return { unread: items.filter((a) => !a.read).length, items: items.map(({ id, type, title, body, link, read, createdAt }) => ({ id, type, title, body, link, read, createdAt })) };
    }],
    ['POST', '/notifications/read', null, async ({ actor }) => {
      await ctx.store.updateAll('alerts', { ...mine(actor), read: false }, { read: true });
      return null;
    }],
  ];
};
