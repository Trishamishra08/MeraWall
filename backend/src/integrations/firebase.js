import { cert, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

/** The browser or app was removed, or notifications were switched off there. */
const GONE = ['messaging/registration-token-not-registered', 'messaging/invalid-registration-token'];

/** Returns a sender: takes messages, answers for each { ok, gone, error }. */
export function firebaseSender(serviceAccount) {
  const messaging = getMessaging(initializeApp({ credential: cert(serviceAccount) }));
  return async (messages) => {
    const { responses } = await messaging.sendEach(messages);
    return responses.map(({ success, error }) => ({ ok: success, gone: GONE.includes(error?.code), error: error?.code }));
  };
}
