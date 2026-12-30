/**
 * Demo mode: answers the same paths as the real API, from this browser's storage.
 * Staff and advertiser rules come from packages/platform, exactly as in the backend.
 */
import {
  LEAD_STATUS, LEAD_STATUS_META, PHOTO_SLOTS, PUBLIC_LISTS, PUBLIC_STATUSES, buildTimeline, createLeadSchema, enquirySchema, isListed, leadMessage, publicWallFields,
  loginSchema, requestOtpSchema, summarizeWalls, toAdvertiserAppContent, toOwnerAppContent, toWebsiteContent, updateOwnerSchema, verifyOtpSchema, fieldErrors,
} from '@merawall/shared';
import { Refusal, createPlatform } from '@merawall/platform';
import { seedAdvertiser, seedOwner } from './seed.js';
import { load, mediaUrl, save, store, thumbnail } from './store.js';

const OTP = '123456';
const PANELS = ['admin', 'super-admin'];
const platform = createPlatform(store);
const videos = new Map(); // Too large for browser storage: kept until the page is reloaded.

const parse = (schema, input) => {
  const r = schema.safeParse(input);
  if (!r.success) throw new Refusal(400, 'Please check the highlighted details', fieldErrors(r.error));
  return r.data;
};

const publicView = (wall) => ({
  ...publicWallFields(wall),
  photos: wall.media.filter((m) => m.kind === 'photo').map((m) => ({ slot: m.slot, url: mediaUrl(m.key) })),
});

async function publicRoute(method, path, query, body) {
  const listed = async (id) => {
    const wall = await store.one('leads', { leadId: id });
    return wall && isListed(wall) ? wall : null;
  };
  if (method === 'GET' && path === '/walls') {
    const list = PUBLIC_LISTS[query.list] ?? PUBLIC_STATUSES;
    return (await store.find('leads', { status: { $in: list } })).filter(isListed).map(publicView);
  }
  const one = path.match(/^\/walls\/([^/]+)$/);
  if (method === 'GET' && one) {
    const wall = await listed(decodeURIComponent(one[1]));
    if (!wall) throw new Refusal(404, 'This wall is not listed');
    return publicView(wall);
  }
  if (method === 'POST' && path === '/enquiries') {
    const input = parse(enquirySchema, body);
    if (input.wallId && !(await listed(input.wallId))) throw new Refusal(400, 'This wall is no longer listed');
    const enquiry = await store.insert('enquiries', { ...input, enquiryId: `ENQ-${await store.next('enquiry')}`, status: 'NEW' });
    await platform.enquiryReceived(enquiry);
    return { enquiryId: enquiry.enquiryId };
  }
  throw new Refusal(404, 'Route not found');
}

const ownerView = ({ id, mobile, name, whatsapp, city, location = null, photo, createdAt }) => ({ id, mobile, name, whatsapp, city, location, photo: mediaUrl(photo) ?? '', createdAt });

/** What an owner may see: no staff remarks, visit report, branch or duplicate flag. */
function wallView(w) {
  const video = videos.get(w.leadId);
  return {
    leadId: w.leadId, status: w.status, group: LEAD_STATUS_META[w.status].group, contact: w.contact, address: w.address, location: w.location, wallType: w.wallType,
    adMedium: w.adMedium, ownership: w.ownership, facing: w.facing, size: w.size, rent: w.rent, createdAt: w.createdAt,
    cover: mediaUrl(w.media.find((m) => m.slot === 'front').key),
    media: [...w.media.map((m) => ({ slot: m.slot, kind: m.kind, url: mediaUrl(m.key) })), ...(video ? [{ slot: 'video', kind: 'video', url: video }] : [])],
    timeline: buildTimeline(w.history), rejectionReason: w.rejectionReason ?? null,
  };
}

async function createWall(owner, form) {
  if (!(await platform.settings()).registrationOpen) throw new Refusal(409, 'New registrations are paused. Please call us.');
  const input = parse(createLeadSchema, JSON.parse(form.get('data')));
  const media = [];
  const errors = {};
  for (const { key, label } of PHOTO_SLOTS) {
    const file = form.get(key);
    const small = file && (await thumbnail(file));
    if (small) media.push({ slot: key, kind: 'photo', key: small });
    else errors[key] = file ? 'Use a JPG, PNG or WebP photo' : `${label} is required`;
  }
  if (Object.keys(errors).length) throw new Refusal(400, 'Please check your photos and video', errors);
  const already = await store.one('leads', { ownerId: owner.id, clientRef: input.clientRef });
  if (already) return wallView(already);
  const wall = await store.insert('leads', {
    leadId: `MW-${await store.next('lead')}`, ownerId: owner.id, clientRef: input.clientRef,
    contact: { name: input.ownerName, mobile: owner.mobile, whatsapp: input.whatsapp },
    address: { line: input.address, city: input.city, district: input.district, state: input.state, pincode: input.pincode },
    location: input.location, wallType: input.wallType, adMedium: input.adMedium, ownership: input.ownership, facing: input.facing,
    size: { lengthFt: input.lengthFt, heightFt: input.heightFt, areaSqFt: input.areaSqFt }, rent: { amount: input.rentAmount, period: input.rentPeriod }, media,
    status: LEAD_STATUS.NEW, awaitingAccept: true, history: [{ status: LEAD_STATUS.NEW, at: new Date().toISOString(), by: 'owner' }], branchId: '', assignedTo: '', remarks: [], published: true, bookingId: '',
  });
  if (!owner.name) await store.update('owners', { id: owner.id }, { set: { name: input.ownerName, city: input.city } });
  await store.insert('notifications', { ownerId: owner.id, ...leadMessage(wall) });
  await platform.leadSubmitted(wall.leadId);
  if (form.get('video')) videos.set(wall.leadId, URL.createObjectURL(form.get('video')));
  return wallView(wall);
}

async function ownerRoute(ownerId, method, path, body) {
  const owner = await store.one('owners', { id: ownerId });
  if (!owner) throw new Refusal(401, 'Please sign in again');
  const mine = (name) => store.find(name, { ownerId });
  switch (`${method} ${path}`) {
    case 'GET /profile': return ownerView(owner);
    case 'PUT /profile': return ownerView(await store.update('owners', { id: ownerId }, { set: parse(updateOwnerSchema, body) }));
    case 'PUT /profile/photo': return ownerView(await platform.setOwnerPhoto(ownerId, body));
    case 'DELETE /profile': return platform.closeOwner(ownerId);
    case 'GET /walls': return (await mine('leads')).map(wallView);
    case 'GET /walls/summary': return summarizeWalls(await mine('leads'));
    case 'POST /walls': return createWall(owner, body);
    case 'GET /notifications': {
      const items = await mine('notifications');
      return { unread: items.filter((n) => !n.read).length, items };
    }
    case 'POST /notifications/read':
      await store.updateAll('notifications', { ownerId, read: false }, { read: true });
      return null;
    case 'GET /payments': {
      const items = await mine('payments');
      const sum = (status) => items.filter((p) => p.status === status).reduce((t, p) => t + p.amount, 0);
      return { paid: sum('PAID'), pending: sum('PENDING'), items };
    }
    default:
  }
  const one = path.match(/^\/walls\/([^/]+)$/);
  const wall = method === 'GET' && one && (await store.one('leads', { ownerId, leadId: decodeURIComponent(one[1]) }));
  if (!wall) throw new Refusal(404, one ? 'Wall not found' : 'Route not found');
  return wallView(wall);
}

/** Sign-in. New owner and advertiser accounts get sample records, so no screen starts empty. */
async function signIn(area, mobile) {
  if (area === 'advertiser') {
    const { id } = await platform.signInAdvertiser(mobile);
    const db = load();
    if (seedAdvertiser(db, db.advertisers.find((a) => a.advertiserId === id))) save(db);
    return platform.signInAdvertiser(mobile);
  }
  const db = load();
  let owner = db.owners.find((o) => o.mobile === mobile);
  if (!owner) {
    owner = { id: `o${mobile}`, mobile, name: '', whatsapp: mobile, city: '', createdAt: new Date().toISOString() };
    db.owners.push(owner);
  }
  if (seedOwner(db, owner)) save(db);
  return { id: owner.id, user: ownerView(owner) };
}

async function route({ path: full, method, body, token }) {
  const url = new URL(full, 'http://demo');
  const [, area, rest] = url.pathname.match(/^\/([^/]+)(\/.*)$/);
  const query = Object.fromEntries(url.searchParams);
  if (area === 'content') {
    const content = await platform.content();
    return { '/owner-app': toOwnerAppContent(content), '/advertiser-app': toAdvertiserAppContent(content), '/website': toWebsiteContent(content) }[rest];
  }
  if (area === 'public') return publicRoute(method, rest, query, body);
  if (rest === '/auth/login' && PANELS.includes(area)) {
    const { email, password } = parse(loginSchema, body);
    const { id, user } = await platform.signInStaff(email, password, area);
    return { token: `demo:${area}:${id}`, user };
  }
  if (rest === '/auth/otp/request') {
    parse(requestOtpSchema, body);
    return { resendInSeconds: 30, devOtp: OTP };
  }
  if (rest === '/auth/otp/verify') {
    const { mobile, otp } = parse(verifyOtpSchema, body);
    if (otp !== OTP) throw new Refusal(400, 'Incorrect OTP');
    const { id, user } = await signIn(area, mobile);
    return { token: `demo:${area}:${id}`, user };
  }
  if (rest === '/auth/logout') return null;
  const [, audience, id] = token?.match(/^demo:([^:]+):(.+)$/) ?? [];
  if (audience !== area) throw new Refusal(401, 'Please sign in again');
  const request = { method, path: rest, query, body };
  if (PANELS.includes(area)) return platform.staff(id, area, request);
  if (area === 'advertiser') return platform.advertiser(id, request);
  return ownerRoute(id, method, rest, body);
}

/** Resolves to { status, body }, like an HTTP answer. */
export async function handle(request) {
  await new Promise((done) => setTimeout(done, 150));
  try {
    // A round trip through JSON, as over a network, so a screen can never change stored records.
    const body = request.body instanceof FormData ? request.body : request.body && JSON.parse(JSON.stringify(request.body));
    const answer = await route({ ...request, body });
    return { status: 200, body: answer === undefined || answer === null ? null : JSON.parse(JSON.stringify(answer)) };
  } catch (err) {
    if (err instanceof Refusal) return { status: err.status, body: { error: { message: err.message, fields: err.fields } } };
    throw err;
  }
}
