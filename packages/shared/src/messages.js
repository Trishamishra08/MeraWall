import { LEAD_STATUS as S } from './lead-status.js';

const MESSAGES = {
  [S.NEW]: ['Wall registered', (l) => `Your request ${l.leadId} has been received. Our team will contact you soon.`],
  [S.CONTACTED]: ['We contacted you', (l) => `Our team has spoken with you about ${l.leadId}.`],
  [S.SITE_VISIT_PENDING]: ['Site visit scheduled', (l) => `A field executive will visit your wall ${l.leadId}.`],
  [S.UNDER_VERIFICATION]: ['Verification started', (l) => `Photos, location and ownership of ${l.leadId} are being checked.`],
  [S.APPROVED]: ['Wall approved', (l) => `Congratulations! ${l.leadId} is approved for advertising.`],
  [S.AGREEMENT_PENDING]: ['Agreement pending', (l) => `Please complete the agreement for ${l.leadId}.`],
  [S.AVAILABLE]: ['Wall is live', (l) => `${l.leadId} is now visible to advertisers.`],
  [S.BOOKED]: ['Wall booked', (l) => `Good news! An advertiser has booked ${l.leadId}.`],
  [S.ACTIVE]: ['Advertisement posted', (l) => `The advertisement on ${l.leadId} is now active.`],
  [S.REJECTED]: ['Wall not accepted', (l) => `${l.leadId} could not be accepted. ${l.rejectionReason ?? ''}`.trim()],
};

export function leadMessage(lead) {
  const [title, body] = MESSAGES[lead.status];
  return { type: lead.status, title, body: body(lead), leadId: lead.leadId };
}

/** Where a notification leads inside its app. Staff and advertiser alerts carry their own link. */
export function notificationLink(n) {
  if (n.link) return n.link;
  if (n.paymentId) return `/earnings/${n.paymentId}`;
  return n.leadId ? `/walls/${n.leadId}` : '/notifications';
}
