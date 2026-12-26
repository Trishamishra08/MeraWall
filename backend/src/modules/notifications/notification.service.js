import { leadMessage } from '@merawall/shared';
import { Notification } from './notification.model.js';

/** In-app today. SMS, WhatsApp and push fan out from here so callers stay unchanged. */
export async function notifyLeadStatus(lead) {
  try {
    await Notification.create({ owner: lead.owner, ...leadMessage(lead) });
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
