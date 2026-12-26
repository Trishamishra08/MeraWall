/** Where an alert leads. Staff and advertiser alerts carry their own link. */
export function notificationLink(n) {
  if (n.link) return n.link;
  if (n.paymentId) return `/earnings/${n.paymentId}`;
  return n.leadId ? `/walls/${n.leadId}` : '/notifications';
}
