/**
 * Lead lifecycle: the single source of truth for every client and the API.
 * A status may only move along `next`; anything else is refused by the backend.
 */
export const LEAD_STATUS = Object.freeze({
  NEW: 'NEW',
  CONTACTED: 'CONTACTED',
  SITE_VISIT_PENDING: 'SITE_VISIT_PENDING',
  UNDER_VERIFICATION: 'UNDER_VERIFICATION',
  APPROVED: 'APPROVED',
  AGREEMENT_PENDING: 'AGREEMENT_PENDING',
  AVAILABLE: 'AVAILABLE',
  BOOKED: 'BOOKED',
  ACTIVE: 'ACTIVE',
  REJECTED: 'REJECTED',
});

const S = LEAD_STATUS;

/** `tone` drives badge colour, `group` drives the owner's filters and counters. */
export const LEAD_STATUS_META = Object.freeze({
  [S.NEW]: { label: 'Submitted', tone: 'pending', group: 'REVIEW', next: [S.CONTACTED, S.REJECTED] },
  [S.CONTACTED]: { label: 'Contacted', tone: 'pending', group: 'REVIEW', next: [S.SITE_VISIT_PENDING, S.REJECTED] },
  [S.SITE_VISIT_PENDING]: { label: 'Site Visit', tone: 'pending', group: 'REVIEW', next: [S.UNDER_VERIFICATION, S.REJECTED] },
  [S.UNDER_VERIFICATION]: { label: 'Under Verification', tone: 'pending', group: 'REVIEW', next: [S.APPROVED, S.REJECTED] },
  [S.APPROVED]: { label: 'Approved', tone: 'success', group: 'APPROVED', next: [S.AGREEMENT_PENDING, S.REJECTED] },
  [S.AGREEMENT_PENDING]: { label: 'Agreement Pending', tone: 'pending', group: 'APPROVED', next: [S.AVAILABLE, S.REJECTED] },
  [S.AVAILABLE]: { label: 'Available', tone: 'success', group: 'APPROVED', next: [S.BOOKED] },
  [S.BOOKED]: { label: 'Booked', tone: 'info', group: 'APPROVED', next: [S.ACTIVE, S.AVAILABLE] },
  [S.ACTIVE]: { label: 'Ad Active', tone: 'info', group: 'APPROVED', next: [S.AVAILABLE] },
  [S.REJECTED]: { label: 'Rejected', tone: 'danger', group: 'REJECTED', next: [] },
});

export const STATUS_GROUPS = Object.freeze(['REVIEW', 'APPROVED', 'REJECTED']);

export const statusesInGroup = (group) =>
  Object.keys(LEAD_STATUS_META).filter((s) => LEAD_STATUS_META[s].group === group);

export const canTransition = (from, to) => Boolean(LEAD_STATUS_META[from]?.next.includes(to));

/** The seven steps an owner sees while a request is processed. */
export const TRACKING_STEPS = Object.freeze([
  { status: S.NEW, title: 'Submitted', text: 'Wall registration submitted successfully.' },
  { status: S.CONTACTED, title: 'Contacted', text: 'Our team contacted you.', upcoming: 'Our team will contact you.' },
  { status: S.SITE_VISIT_PENDING, title: 'Site Visit', text: 'Site visit scheduled by field executive.', upcoming: 'A field executive will visit your wall.' },
  { status: S.UNDER_VERIFICATION, title: 'Under Verification', text: 'Wall details, photos and location are being verified.', upcoming: 'Wall details, photos and location will be verified.' },
  { status: S.APPROVED, title: 'Approval', text: 'Your wall has been approved.', upcoming: 'Wall will be approved after verification.' },
  { status: S.AGREEMENT_PENDING, title: 'Agreement', text: 'Agreement with you is in process.', upcoming: 'Agreement with you will be completed.' },
  { status: S.AVAILABLE, title: 'Available for Advertising', text: 'Your wall is listed for advertisers.', upcoming: 'Your wall will be listed for advertisers.' },
]);

/**
 * Turn a status history ([{ status, at }], oldest first) into display steps.
 * state: 'done' | 'current' | 'upcoming' | 'rejected'
 */
export function buildTimeline(history) {
  const latest = history.at(-1)?.status ?? S.NEW;
  const dateOf = (status) => history.findLast((h) => h.status === status)?.at ?? null;
  const reachedIndex = (status) => TRACKING_STEPS.findIndex((s) => s.status === status);

  const rejected = latest === S.REJECTED;
  // Booked and Active come after the last step, so every step is done.
  const beyond = latest === S.BOOKED || latest === S.ACTIVE;
  const lastProgress = rejected ? history.findLast((h) => h.status !== S.REJECTED)?.status : latest;
  const index = beyond ? TRACKING_STEPS.length : reachedIndex(lastProgress);

  const steps = TRACKING_STEPS.map((step, i) => {
    const finalStepReached = i === index && step.status === S.AVAILABLE;
    const state = i < index || finalStepReached || (rejected && i === index) ? 'done' : i === index ? 'current' : 'upcoming';
    return {
      title: step.title,
      text: state === 'upcoming' ? step.upcoming : step.text,
      state,
      at: state === 'upcoming' ? null : dateOf(step.status),
    };
  });

  if (!rejected) return steps;
  return [
    ...steps.filter((s) => s.state === 'done'),
    { title: 'Rejected', text: 'This wall could not be accepted.', state: 'rejected', at: dateOf(S.REJECTED) },
  ];
}
