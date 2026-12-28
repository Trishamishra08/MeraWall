/** Demo records in this browser's storage, with the same store functions the backend offers. */
import { Refusal } from '@merawall/platform';
import { firstData, refreshSamples } from './seed.js';

const KEY = 'merawall.demo.v2';
/** Stored by name, because a picture's address differs between the clients. */
const SAMPLE_PHOTOS = Object.fromEntries(
  Object.entries(import.meta.glob('./photos/*.jpg', { eager: true, import: 'default' })).map(([file, url]) => [`wall${file.match(/\d+/)[0]}`, url]),
);
export const mediaUrl = (key) => (key ? SAMPLE_PHOTOS[key] ?? key : null);

export function save(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    throw new Refusal(507, 'Demo storage is full. Clear this site\'s data in the browser and try again.');
  }
}

export function load() {
  const saved = localStorage.getItem(KEY);
  if (saved) {
    const db = JSON.parse(saved);
    if (refreshSamples(db)) save(db);
    return db;
  }
  const db = firstData(readOld());
  localStorage.removeItem('merawall.demo.v1');
  save(db);
  return db;
}

/** Owners and the walls they registered themselves, from the first version of the demo. */
function readOld() {
  try {
    const old = JSON.parse(localStorage.getItem('merawall.demo.v1'));
    return old && { owners: old.owners, lastId: old.lastId, walls: old.walls.filter((w) => !/^(sample|platform)-/.test(w.clientRef)) };
  } catch {
    return null;
  }
}

/** A small copy of a photo, because browser storage holds only a few MB. */
export async function thumbnail(blob) {
  const bitmap = await createImageBitmap(blob).catch(() => null);
  if (!bitmap) return null;
  const scale = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.7);
}

const read = (doc, path) => path.split('.').reduce((v, k) => v?.[k], doc);
const matches = (doc, filter) => Object.entries(filter).every(([path, want]) => {
  const value = read(doc, path) ?? '';
  return want?.$in ? want.$in.includes(value) : value === (want ?? '');
});
const newest = (list) => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

/** Every call reads and writes in one go, so two requests can never overwrite each other. */
export const store = {
  async find(name, filter, { limit } = {}) {
    return newest(load()[name].filter((d) => matches(d, filter))).slice(0, limit);
  },
  one: async (name, filter) => load()[name].find((d) => matches(d, filter)) ?? null,
  async insert(name, doc) {
    const db = load();
    const saved = { id: `${name}-${(db.seq.id += 1)}`, createdAt: new Date().toISOString(), ...(name === 'notifications' && { read: false }), ...doc };
    db[name].unshift(saved);
    save(db);
    return structuredClone(saved);
  },
  async update(name, filter, { set = {}, push = {} }) {
    const db = load();
    const doc = db[name].find((d) => matches(d, filter));
    if (!doc) return null;
    Object.assign(doc, set);
    for (const [key, value] of Object.entries(push)) (doc[key] ??= []).push(value);
    save(db);
    return structuredClone(doc);
  },
  async updateAll(name, filter, set) {
    const db = load();
    db[name].filter((d) => matches(d, filter)).forEach((d) => Object.assign(d, set));
    save(db);
  },
  async next(name) {
    const db = load();
    db.seq[name] = (db.seq[name] ?? 1000) + 1;
    save(db);
    return db.seq[name];
  },
  mediaUrl,
  async savePhoto(data) {
    const small = await thumbnail(await (await fetch(data)).blob());
    if (!small) throw new Refusal(400, 'Use a JPG, PNG or WebP photo');
    return small;
  },
};

// Another tab changed the demo data, for example the Admin Panel: refresh this one.
window.addEventListener('storage', (e) => { if (e.key === KEY) window.dispatchEvent(new Event('merawall:updated')); });
