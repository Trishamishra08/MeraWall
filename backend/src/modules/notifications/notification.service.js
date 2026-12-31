import { AUDIENCE, leadMessage } from '@merawall/shared';
import { push } from '../push/push.service.js';
import { Notification } from './notification.model.js';

export async function notifyLeadStatus(lead) {
  try {
    const saved = await Notification.create({ owner: lead.owner, ...leadMessage(lead) });
    push(AUDIENCE.OWNER, lead.owner, saved);
  } catch (err) {
    // The lead is already saved; a failed notification must not undo or fail it.
    console.error('Notification failed', lead.leadId, err);
  }
}

const toView = (n) => ({
  id: n.id, type: n.type, title: n.title, body: n.body, leadId: n.leadId, paymentId: n.paymentId, read: Boolean(n.readAt), createdAt: n.createdAt,
});

export async function listNotifications(ownerId) {
  const [items, unread] = await Promise.all([
    Notification.find({ owner: ownerId }).sort({ createdAt: -1, _id: -1 }).limit(100),
    Notification.countDocuments({ owner: ownerId, readAt: null }),
  ]);
  return { unread, items: items.map(toView) };
}

export const markAllRead = (ownerId) => Notification.updateMany({ owner: ownerId, readAt: null }, { readAt: new Date() });
