/** Booking lifecycle. The wall follows it: CONFIRMED books the wall, ACTIVE posts the ad, the end frees it. */
export const BOOKING_STATUS = Object.freeze({
  REQUESTED: 'REQUESTED', QUOTED: 'QUOTED', CONFIRMED: 'CONFIRMED', ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED', CANCELLED: 'CANCELLED', DECLINED: 'DECLINED',
});
const B = BOOKING_STATUS;

export const BOOKING_META = Object.freeze({
  [B.REQUESTED]: { label: 'Price Pending', tone: 'pending', next: [B.QUOTED, B.DECLINED, B.CANCELLED] },
  [B.QUOTED]: { label: 'Price Sent', tone: 'pending', next: [B.QUOTED, B.CONFIRMED, B.DECLINED, B.CANCELLED] },
  [B.CONFIRMED]: { label: 'Confirmed', tone: 'success', next: [B.ACTIVE, B.CANCELLED] },
  [B.ACTIVE]: { label: 'Ad Live', tone: 'info', next: [B.COMPLETED] },
  [B.COMPLETED]: { label: 'Completed', tone: 'success', next: [] },
  [B.CANCELLED]: { label: 'Cancelled', tone: 'danger', next: [] },
  [B.DECLINED]: { label: 'Declined', tone: 'danger', next: [] },
});

export const OPEN_BOOKINGS = Object.freeze([B.REQUESTED, B.QUOTED]);
export const RUNNING_BOOKINGS = Object.freeze([B.CONFIRMED, B.ACTIVE]);

const STEPS = [
  [B.REQUESTED, 'Request sent', 'We received your request.', ''],
  [B.QUOTED, 'Price shared', 'Our team sent you the price.', 'Our team will send you the price.'],
  [B.CONFIRMED, 'Booking confirmed', 'The wall is reserved for you.', 'Accept the price to reserve the wall.'],
  [B.ACTIVE, 'Advertisement live', 'Your advertisement is on the wall.', 'We put your advertisement on the wall.'],
  [B.COMPLETED, 'Completed', 'The booking period has ended.', 'The booking period ends.'],
];

/** Same step shape as buildTimeline, so both apps draw it with one component. */
export function buildBookingTimeline(history) {
  const latest = history.at(-1).status;
  const at = (status) => history.findLast((h) => h.status === status)?.at ?? null;
  const closed = latest === B.CANCELLED || latest === B.DECLINED;
  const progress = closed ? history.findLast((h) => STEPS.some(([s]) => s === h.status)).status : latest;
  const index = STEPS.findIndex(([s]) => s === progress);
  const steps = STEPS.map(([status, title, text, upcoming], i) => ({
    title,
    text: i > index ? upcoming : text,
    state: i > index ? 'upcoming' : i < index || closed || status === B.COMPLETED ? 'done' : 'current',
    at: i > index ? null : at(status),
  }));
  if (!closed) return steps;
  return [...steps.slice(0, index + 1), { title: BOOKING_META[latest].label, text: 'This booking is closed.', state: 'rejected', at: at(latest) }];
}

export const ENQUIRY_STATUS = Object.freeze({
  NEW: { label: 'New', tone: 'pending' },
  CONTACTED: { label: 'Contacted', tone: 'info' },
  CLOSED: { label: 'Closed', tone: 'success' },
});

export const INVOICE_STATUS = Object.freeze({
  PENDING: { label: 'Payment Pending', tone: 'pending' },
  PAID: { label: 'Paid', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
  REFUND_DUE: { label: 'Refund Due', tone: 'danger' },
});
