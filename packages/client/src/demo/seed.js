/** Sample records for demo mode. None of these people, companies or walls are real. */
import { BOOKING_STATUS as B, LEAD_STATUS as S, PHOTO_SLOTS, leadMessage, monthlyRent } from '@merawall/shared';
import { branchFor } from '@merawall/platform';

const DAY = 86_400_000;
const ago = (days) => new Date(Date.now() - days * DAY).toISOString();
const dateIn = (days) => new Date(Date.now() + days * DAY).toISOString().slice(0, 10);
const monthOf = (iso) => new Date(iso).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

const PLACES = {
  Jaipur: ['Rajasthan', '302015', 26.8505, 75.7925, 'Plot 24, Tonk Road'],
  Ajmer: ['Rajasthan', '305001', 26.4499, 74.6399, '7, Station Road'],
  Kota: ['Rajasthan', '324005', 25.1825, 75.8391, '18, Jhalawar Road'],
  Udaipur: ['Rajasthan', '313001', 24.5854, 73.7125, '3, Lake Palace Road'],
  Indore: ['Madhya Pradesh', '452010', 22.7533, 75.8937, '12, Vijay Nagar'],
};
const PATH = [S.NEW, S.CONTACTED, S.SITE_VISIT_PENDING, S.UNDER_VERIFICATION, S.APPROVED, S.AGREEMENT_PENDING, S.AVAILABLE, S.BOOKED, S.ACTIVE];

const BRANCHES = [
  { branchId: 'BR-1001', name: 'Jaipur Branch', city: 'Jaipur', districts: ['Jaipur', 'Ajmer', 'Kota', 'Udaipur'] },
  { branchId: 'BR-1002', name: 'Indore Branch', city: 'Indore', districts: ['Indore'] },
];
const STAFF = [
  ['ST-1001', 'Vikram Singh', '9000000001', 'SUPER_ADMIN', ''],
  ['ST-1002', 'Anita Verma', '9000000002', 'ADMIN', ''],
  ['ST-1003', 'Rajesh Kumar', '9000000003', 'BRANCH_MANAGER', 'BR-1001'],
  ['ST-1004', 'Imran Khan', '9000000004', 'FIELD_EXECUTIVE', 'BR-1001'],
  ['ST-1005', 'Pooja Jain', '9000000005', 'BRANCH_MANAGER', 'BR-1002'],
  ['ST-1006', 'Deepak Patel', '9000000006', 'FIELD_EXECUTIVE', 'BR-1002'],
];
const OWNERS = [['Suresh Meena', '9000000101', 'Jaipur'], ['Kavita Rathore', '9000000102', 'Udaipur'], ['Mahesh Gupta', '9000000103', 'Kota'], ['Sunita Yadav', '9000000104', 'Indore']];
const ADVERTISERS = [['Neha Kapoor', 'Sample Tea Company', '9000000201', 'Jaipur'], ['Arjun Shah', 'Sample Cement', '9000000202', 'Indore']];
export const PLATFORM_WALLS = [
  // photo, type, facing, medium, length, height, rent, city, owner, status, registered days ago
  ['wall4', 'BUILDING', 'MAIN_ROAD', 'BOTH', 60, 15, 7000, 'Jaipur', 0, S.AVAILABLE, 40],
  ['wall5', 'BUILDING', 'MAIN_ROAD', 'PAINTING', 50, 14, 6000, 'Jaipur', 0, S.ACTIVE, 41],
  ['wall1', 'HOUSE', 'HIGHWAY', 'PAINTING', 45, 20, 5500, 'Udaipur', 1, S.AVAILABLE, 42],
  ['wall2', 'SHOP', 'MARKET', 'BANNER', 28, 12, 3200, 'Kota', 2, S.AVAILABLE, 43],
  ['wall3', 'BUILDING', 'HIGHWAY', 'BOTH', 70, 18, 9000, 'Ajmer', 0, S.AVAILABLE, 44],
  ['wall5', 'SHOP', 'MARKET', 'PAINTING', 32, 12, 3800, 'Indore', 3, S.BOOKED, 45],
  ['wall1', 'HOUSE', 'MAIN_ROAD', 'BOTH', 36, 14, 4000, 'Jaipur', 0, S.NEW, 0.2],
  ['wall2', 'SHOP', 'MARKET', 'BANNER', 22, 10, 2500, 'Indore', 3, S.NEW, 0.6],
  ['wall3', 'BUILDING', 'HIGHWAY', 'BOTH', 55, 20, 7500, 'Jaipur', 1, S.SITE_VISIT_PENDING, 4],
  ['wall1', 'HOUSE', 'MAIN_ROAD', 'PAINTING', 30, 12, 3000, 'Kota', 2, S.UNDER_VERIFICATION, 6],
  ['wall2', 'SHOP', 'MAIN_ROAD', 'BANNER', 26, 11, 2800, 'Indore', 3, S.REJECTED, 12],
];

/** One wall with everything that belongs to its status. Returns the wall. */
function addWall(db, { leadId, owner, photo, wallType, facing, adMedium = 'BOTH', length, height, rent, city, status, days, clientRef }) {
  const [state, pincode, lat, lng, line] = PLACES[city];
  const rejected = status === S.REJECTED;
  const steps = rejected ? [...PATH.slice(0, 4), S.REJECTED] : PATH.slice(0, PATH.indexOf(status) + 1);
  const gap = Math.min(0.6, days / (steps.length + 1));
  const history = steps.map((s, i) => ({ status: s, at: ago(days - i * gap), by: i ? 'Sample team' : 'owner' }));
  const address = { line, city, district: city, state, pincode };
  const branchId = branchFor(db.branches, address);
  const executive = db.staff.find((s) => s.branchId === branchId && s.role === 'FIELD_EXECUTIVE');
  const reached = (s) => steps.includes(s);
  const wall = {
    id: `leads-${(db.seq.id += 1)}`, leadId, ownerId: owner.id, clientRef, contact: { name: owner.name, mobile: owner.mobile, whatsapp: owner.whatsapp },
    address, location: { lat, lng }, wallType, adMedium, ownership: 'OWN', facing, size: { lengthFt: length, heightFt: height, areaSqFt: length * height },
    rent: { amount: rent, period: 'MONTHLY' }, media: PHOTO_SLOTS.map(({ key }) => ({ slot: key, kind: 'photo', key: photo })), status, history, createdAt: ago(days),
    branchId, assignedTo: reached(S.CONTACTED) ? executive?.staffId ?? '' : '', remarks: [], published: true, bookingId: '',
    ...(reached(S.SITE_VISIT_PENDING) && { visitAt: status === S.SITE_VISIT_PENDING ? dateIn(1) : ago(days - 2 * gap).slice(0, 10) }),
    ...(reached(S.UNDER_VERIFICATION) && { visit: { photosOk: true, locationOk: true, ownershipOk: !rejected, lengthFt: length, heightFt: height, note: rejected ? 'A tree covers most of the wall.' : 'Wall is clear and matches the photos.', location: { lat, lng }, distanceM: 0, photos: [photo], at: history[3].at, by: executive?.name ?? '' } }),
    ...(reached(S.AVAILABLE) && { agreement: { rentPerMonth: rent, startDate: ago(days - 6 * gap).slice(0, 10), months: 12, signedAt: history[6].at, by: 'Sample team' } }),
    ...(rejected && { rejectionReason: 'Wall is not clearly visible from the road.' }),
  };
  db.leads.push(wall);
  history.forEach((h) => note(db, owner.id, leadMessage({ ...wall, status: h.status }), h.at));
  return wall;
}

const note = (db, ownerId, message, at) =>
  db.notifications.push({ id: `notifications-${(db.seq.id += 1)}`, ownerId, read: at < ago(7), createdAt: at, ...message });

function addBooking(db, wall, advertiser, status, { days, price, startIn = 5, months = 6 }) {
  const order = [B.REQUESTED, B.QUOTED, B.CONFIRMED, B.ACTIVE, B.COMPLETED];
  const history = order.slice(0, order.indexOf(status) + 1).map((s, i) => ({ status: s, at: ago(Math.max(0, days - i * 0.5)), by: 'Sample team' }));
  const booking = {
    id: `bookings-${(db.seq.id += 1)}`, bookingId: `BK-${(db.seq.booking += 1)}`, leadId: wall.leadId, advertiserId: advertiser.advertiserId, source: 'APP',
    adMedium: wall.adMedium === 'BOTH' ? 'BANNER' : wall.adMedium, startDate: dateIn(startIn), months, message: 'Please share your best price.', status, history, createdAt: ago(days),
    ...(status !== B.REQUESTED && { pricePerMonth: price, quoteNote: 'Printing and fixing included.' }), ...([B.ACTIVE, B.COMPLETED].includes(status) && { proofKey: 'wall5' }),
  };
  db.bookings.push(booking);
  if ([B.CONFIRMED, B.ACTIVE, B.COMPLETED].includes(status)) {
    db.invoices.push({
      id: `invoices-${(db.seq.id += 1)}`, invoiceId: `INV-A${(db.seq.invoice += 1)}`, bookingId: booking.bookingId, advertiserId: advertiser.advertiserId, leadId: wall.leadId,
      amount: price * months, status: status === B.CONFIRMED ? 'PENDING' : 'PAID', paidAt: status === B.CONFIRMED ? null : history[2].at, reference: '', createdAt: history[2].at,
    });
    if (status !== B.COMPLETED) wall.bookingId = booking.bookingId;
  }
  return booking;
}

function addRent(db, wall, status, monthsBack) {
  const when = new Date();
  when.setDate(15);
  when.setMonth(when.getMonth() - monthsBack);
  const at = monthsBack ? when.toISOString() : ago(1);
  const id = `payments-${(db.seq.id += 1)}`;
  db.payments.push({ id, ownerId: wall.ownerId, leadId: wall.leadId, amount: wall.agreement?.rentPerMonth ?? monthlyRent(wall.rent), periodLabel: monthOf(when), status, paidAt: status === 'PAID' ? at : null, reference: '', createdAt: at });
  if (status === 'PENDING') note(db, wall.ownerId, { type: 'PAYMENT_PENDING', title: 'Payment pending', body: `Rent for ${wall.leadId} is due. Tap to see the invoice.`, paymentId: id }, at);
}

export function firstData(old) {
  const db = {
    seq: { id: 0, lead: old?.lastId ?? 1000, booking: 1000, invoice: 1000, enquiry: 1002, staff: 1006, branch: 1002, advertiser: 1002 },
    owners: old?.owners.map((o) => ({ ...o, sampleSet: 0 })) ?? [], leads: [], notifications: [], payments: [], enquiries: [], alerts: [], bookings: [], invoices: [], activity: [], content: [],
    branches: BRANCHES.map((b) => ({ ...b, active: true, createdAt: ago(90) })),
    staff: STAFF.map(([staffId, name, mobile, role, branchId]) => ({ staffId, name, mobile, role, branchId, active: true, createdAt: ago(90) })),
    advertisers: ADVERTISERS.map(([name, company, mobile, city], i) => ({ advertiserId: `AD-${1001 + i}`, name, company, mobile, whatsapp: mobile, city, gstin: '', active: true, saved: [], sampleSet: 1, createdAt: ago(60) })),
  };
  const owners = OWNERS.map(([name, mobile, city], i) => ({ id: `platform-${i}`, mobile, name, whatsapp: mobile, city, createdAt: ago(60), sampleSet: 99 }));
  db.owners.push(...owners);
  PLATFORM_WALLS.forEach(([photo, wallType, facing, adMedium, length, height, rent, city, owner, status, days], i) => {
    const wall = addWall(db, { leadId: `MW-${901 + i}`, clientRef: `platform-${i}`, owner: owners[owner], photo, wallType, facing, adMedium, length, height, rent, city, status, days });
    if (status === S.ACTIVE) { addBooking(db, wall, db.advertisers[0], B.ACTIVE, { days: 20, price: Math.round(rent * 1.3), startIn: -18 }); addRent(db, wall, 'PENDING', 0); }
    if (status === S.BOOKED) addBooking(db, wall, db.advertisers[1], B.CONFIRMED, { days: 3, price: Math.round(rent * 1.3) });
  });
  addBooking(db, db.leads[4], db.advertisers[1], B.REQUESTED, { days: 0.3, price: 0 });
  // Walls registered in the earlier demo, brought up to date.
  for (const w of old?.walls ?? []) {
    const wall = {
      ...w, id: `leads-${(db.seq.id += 1)}`, media: w.media.map(({ slot, kind, url }) => ({ slot, kind, key: url })), branchId: branchFor(db.branches, w.address), assignedTo: '', remarks: [], published: true, bookingId: '',
      ...(PATH.indexOf(w.status) >= PATH.indexOf(S.AVAILABLE) && { agreement: { rentPerMonth: monthlyRent(w.rent), startDate: w.createdAt.slice(0, 10), months: 12, signedAt: w.createdAt, by: 'Sample team' } }),
    };
    db.leads.push(wall);
    wall.history.forEach((h) => note(db, wall.ownerId, leadMessage({ ...wall, status: h.status }), h.at));
    if (wall.status === S.ACTIVE) { addBooking(db, wall, db.advertisers[0], B.ACTIVE, { days: 1, price: 5000, startIn: 0 }); addRent(db, wall, 'PENDING', 0); }
    if (wall.status === S.BOOKED) addBooking(db, wall, db.advertisers[0], B.CONFIRMED, { days: 1, price: 5000 });
  }
  db.enquiries = [
    ['ENQ-1001', 'ADVERTISER', 'Rohit Sample', '9000000301', 'Sample Sweets', 'MW-901', 'I am interested in wall MW-901 for two months.', 0.4],
    ['ENQ-1002', 'CONTACT', 'Meera Sample', '9000000302', '', '', 'Do you accept walls in Bhilwara?', 1.2],
  ].map(([enquiryId, type, name, mobile, company, wallId, message, days]) => ({ enquiryId, type, name, mobile, company, city: '', wallId, message, status: 'NEW', createdAt: ago(days) }));
  return db;
}

const OWNER_SET = 5;
/** Every owner account starts with six walls at different stages. */
export function seedOwner(db, owner) {
  if (owner.sampleSet >= OWNER_SET) return false;
  if (!owner.name) Object.assign(owner, { name: 'Ramesh Sharma', city: 'Jaipur' });
  [
    ['wall3', 'BUILDING', 'HIGHWAY', 60, 20, 8000, 'Jaipur', S.ACTIVE], ['wall1', 'HOUSE', 'MAIN_ROAD', 35, 14, 4200, 'Jaipur', S.BOOKED],
    ['wall2', 'SHOP', 'MARKET', 30, 12, 3500, 'Indore', S.AVAILABLE], ['wall3', 'BUILDING', 'MAIN_ROAD', 50, 18, 6500, 'Indore', S.APPROVED],
    ['wall1', 'HOUSE', 'MAIN_ROAD', 40, 15, 5000, 'Indore', S.UNDER_VERIFICATION], ['wall2', 'SHOP', 'MARKET', 24, 10, 2800, 'Jaipur', S.CONTACTED],
  ].forEach(([photo, wallType, facing, length, height, rent, city, status], i) => {
    const days = 36 - i * 6;
    const wall = addWall(db, { leadId: `MW-${(db.seq.lead += 1)}`, clientRef: `sample-${i}`, owner, photo, wallType, facing, length, height, rent, city, status, days });
    if (status === S.ACTIVE) {
      addBooking(db, wall, db.advertisers[0], B.ACTIVE, { days: 30, price: Math.round(rent * 1.3), startIn: -28 });
      addRent(db, wall, 'PAID', 1);
      addRent(db, wall, 'PENDING', 0);
    }
    if (status === S.BOOKED) addBooking(db, wall, db.advertisers[1], B.CONFIRMED, { days: 25, price: Math.round(rent * 1.3) });
  });
  owner.sampleSet = OWNER_SET;
  return true;
}

/** A new advertiser account shows one live booking and one price waiting for an answer. */
export function seedAdvertiser(db, advertiser) {
  if (advertiser.sampleSet) return false;
  if (!advertiser.company) Object.assign(advertiser, { name: 'Priya Sharma', company: 'Sample Brand', city: 'Jaipur' });
  const owner = db.owners.find((o) => o.id === 'platform-0');
  const wall = addWall(db, { leadId: `MW-${(db.seq.lead += 1)}`, clientRef: `advertiser-${advertiser.advertiserId}`, owner, photo: 'wall5', wallType: 'BUILDING', facing: 'MAIN_ROAD', adMedium: 'PAINTING', length: 48, height: 14, rent: 5800, city: 'Jaipur', status: S.ACTIVE, days: 28 });
  addBooking(db, wall, advertiser, B.ACTIVE, { days: 22, price: 7600, startIn: -20 });
  addRent(db, wall, 'PENDING', 0);
  const free = db.leads.find((l) => l.leadId === 'MW-903' && l.status === S.AVAILABLE) ?? db.leads.find((l) => l.status === S.AVAILABLE);
  if (free) {
    const offer = addBooking(db, free, advertiser, B.QUOTED, { days: 1, price: Math.round((free.agreement.rentPerMonth * 1.3) / 100) * 100, months: 3 });
    db.alerts.push({ id: `alerts-${(db.seq.id += 1)}`, to: `advertiser:${advertiser.advertiserId}`, type: 'QUOTED', title: 'Price received', body: `The price for ${free.leadId} is ready. Please check and confirm.`, link: `/bookings/${offer.bookingId}`, read: false, createdAt: ago(0.5) });
  }
  advertiser.sampleSet = 1;
  return true;
}
