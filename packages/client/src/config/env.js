/** App settings from frontend/.env. vite.config.js has already checked the mode. */
export const env = Object.freeze({
  isDemo: import.meta.env.VITE_DATA_MODE === 'demo',
  /** Without it the apps show a sample map. */
  googleMapsKey: import.meta.env.VITE_GOOGLE_MAPS_KEY || '',
  apiUrl: (import.meta.env.VITE_API_URL || '').replace(/\/$/, ''),
});

/** Addresses of the other clients. */
const base = (value, fallback) => (value || fallback).replace(/\/$/, '');
export const links = Object.freeze({
  website: (path = '') => `${base(import.meta.env.VITE_WEBSITE_URL, '/user')}/${path}`,
  ownerApp: (path = '') => `${base(import.meta.env.VITE_OWNER_APP_URL, '/owner')}/${path}`,
  advertiserApp: (path = '') => `${base(import.meta.env.VITE_ADVERTISER_APP_URL, '/advertiser')}/${path}`,
});
