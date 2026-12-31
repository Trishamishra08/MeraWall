import { env } from '../config/env.js';
import { api } from '../lib/api.js';

const supported = () => window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

/** off = not set up, or this browser cannot do it. ask = not decided yet. blocked = refused in the browser. on = allowed. */
export function pushState() {
  if (!env.firebase || env.isDemo || !supported()) return 'off';
  return { default: 'ask', denied: 'blocked', granted: 'on' }[Notification.permission];
}

/** An iPhone can only do it for an app on the Home Screen. */
export const needsHomeScreen = () => Boolean(env.firebase) && !env.isDemo && /iPhone|iPad/.test(navigator.userAgent) && !supported();

/** Tells the backend where to reach the signed-in person. Safe to repeat: Firebase answers with the same token until it changes. */
export async function registerPush() {
  await navigator.serviceWorker.register('/push-sw.js');
  const serviceWorkerRegistration = await navigator.serviceWorker.ready;
  // Loaded only when needed, so it does not slow down the first page.
  const [{ getApps, initializeApp }, { getMessaging, getToken }] = await Promise.all([import('firebase/app'), import('firebase/messaging')]);
  const app = getApps()[0] ?? initializeApp(env.firebase.config);
  const token = await getToken(getMessaging(app), { vapidKey: env.firebase.vapidKey, serviceWorkerRegistration });
  await api('~/auth/push-token', { method: 'PUT', body: { platform: 'web', token } });
}

/** Must be called from a click. Returns the new state. */
export async function turnOnPush() {
  if (await Notification.requestPermission() === 'granted') await registerPush();
  return pushState();
}
