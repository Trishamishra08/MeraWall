/**
 * Runs in the background of the browser and shows notifications, also when Mera Wall is closed.
 * Served at /push-sw.js, once for every app and panel: a browser has one Firebase token, and each message names its `area`.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

const windowsOf = async (area) => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((w) => new URL(w.url).pathname.startsWith(`/${area}/`));

async function show({ id, type, title, body, link, area }) {
  const windows = await windowsOf(area);
  // Open pages load the news at once, so the pop-up and the ring start without waiting.
  windows.forEach((w) => w.postMessage({ merawall: 'news' }));
  if (windows.some((w) => w.focused)) return;
  const newLead = type === 'NEW_LEAD';
  await self.registration.showNotification(title, {
    body, tag: id, data: { link, area }, icon: `/${area}/icon-192.png`, requireInteraction: newLead, ...(newLead && { vibrate: [400, 200, 400, 200, 400] }),
  });
}

async function open({ link, area }) {
  const [page] = await windowsOf(area);
  if (!page) return self.clients.openWindow(`/${area}${link}`);
  page.postMessage({ merawall: 'open', link });
  return page.focus();
}

self.addEventListener('push', (event) => {
  const message = event.data?.json()?.data;
  if (message?.title) event.waitUntil(show(message));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(open(event.notification.data));
});
