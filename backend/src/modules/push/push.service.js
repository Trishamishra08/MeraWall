import { notificationLink } from '@merawall/shared';
import { PUSH_TOKENS } from '../../core/push-tokens.js';

/** Only the running server sends. Scripts and tests do not, unless they set a sender themselves. */
let sender = null;
export const setPushSender = (send) => { sender = send; };

export async function savePushToken({ audience, area, subject, session, expiresAt, device }, { platform, token }) {
  const tokens = PUSH_TOKENS[platform];
  await tokens.findOneAndUpdate({ token, area }, { audience, subject, session, expiresAt, device }, { upsert: true });
  // Firebase replaces tokens now and then: one sign-in keeps only its newest.
  await tokens.deleteMany({ session, area, token: { $ne: token } });
}

const MESSAGE = {
  // Data only: push-sw.js shows it, and leaves it out when the person is looking at that page already.
  web: ({ token, area }, { id, type, title, body, link }) => ({ token, data: { id, type, title, body, link, area }, webpush: { headers: { Urgency: 'high', TTL: '86400' } } }),
  app: ({ token, area }, { id, type, title, body, link }) => ({
    token, notification: { title, body }, data: { id, type, link, area }, android: { priority: 'high', notification: { sound: 'default' } }, apns: { payload: { aps: { sound: 'default' } } },
  }),
};

async function send(audience, subject, note) {
  const content = { id: note.id, type: note.type, title: note.title, body: note.body, link: notificationLink(note) };
  const found = await Promise.all(Object.entries(PUSH_TOKENS).map(async ([platform, tokens]) =>
    (await tokens.find({ audience, subject }).lean()).map((t) => ({ tokens, id: t._id, message: MESSAGE[platform](t, content) }))));
  const all = found.flat();
  if (!all.length) return;
  const results = await sender(all.map((t) => t.message));
  await Promise.all(all.filter((_, i) => results[i].gone).map((t) => t.tokens.deleteOne({ _id: t.id })));
  const errors = results.filter((r) => !r.ok && !r.gone).map((r) => r.error);
  if (errors.length) console.error(`Push: ${errors.length} of ${all.length} not sent (${[...new Set(errors)].join(', ')})`);
}

/** Sends a saved notification to every device of the person. Nobody waits for it, and trouble here never undoes the work. */
export function push(audience, subject, note) {
  if (sender) send(audience, String(subject), note).catch((err) => console.error('Push failed', err.message));
}
