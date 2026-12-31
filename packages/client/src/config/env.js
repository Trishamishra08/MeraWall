/** The values of firebaseConfig as JSON. Without them, or when they are not readable, notifications to the device are off. */
function readFirebase() {
  const { VITE_FIREBASE_CONFIG: config, VITE_FIREBASE_VAPID_KEY: vapidKey } = import.meta.env;
  if (!config || !vapidKey) return null;
  try {
    return { config: JSON.parse(config), vapidKey: vapidKey.trim() };
  } catch {
    console.warn('VITE_FIREBASE_CONFIG is not valid JSON, so notifications are off');
    return null;
  }
}

/** App settings from frontend/.env. vite.config.js has already checked the mode. */
export const env = Object.freeze({
  isDemo: import.meta.env.VITE_DATA_MODE === 'demo',
  /** Without it the apps show a sample map. */
  googleMapsKey: import.meta.env.VITE_GOOGLE_MAPS_KEY || '',
  firebase: readFirebase(),
  apiUrl: (import.meta.env.VITE_API_URL || '').replace(/\/$/, ''),
});

/** Addresses of the other clients. */
const base = (value, fallback) => (value || fallback).replace(/\/$/, '');
export const links = Object.freeze({
  website: (path = '') => `${base(import.meta.env.VITE_WEBSITE_URL, '/user')}/${path}`,
  ownerApp: (path = '') => `${base(import.meta.env.VITE_OWNER_APP_URL, '/owner')}/${path}`,
  advertiserApp: (path = '') => `${base(import.meta.env.VITE_ADVERTISER_APP_URL, '/advertiser')}/${path}`,
});
