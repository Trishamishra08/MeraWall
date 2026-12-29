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
const TESTS = { $in: (v, list) => list.includes(v), $nin: (v, list) => !list.includes(v), $ne: (v, x) => v !== x, $gte: (v, x) => v >= x, $lte: (v, x) => v <= x };
/** The few MongoDB filters the platform rules use. */
const matches = (doc, filter) => Object.entries(filter).every(([path, want]) => {
  if (path === '$and') return want.every((f) => matches(doc, f));
  if (path === '$or') return want.some((f) => matches(doc, f));
  const value = read(doc, path) ?? '';
  if (want instanceof RegExp) return want.test(value);
  if (want && typeof want === 'object') return Object.entries(want).every(([test, x]) => TESTS[test](value, x));
  return value === (want ?? '');
});
const newest = (list) => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

/** Every call reads and writes in one go, so two requests can never overwrite each other. */
export const store = {
  async find(name, filter, { limit } = {}) {
    return newest(load()[name].filter((d) => matches(d, filter))).slice(0, limit);
  },
  async page(name, filter, { skip, limit }) {
    const all = await this.find(name, filter);
    return { items: all.slice(skip, skip + limit), total: all.length };
  },
  async countBy(name, filter, field) {
    const groups = Map.groupBy(await this.find(name, filter), (d) => read(d, field));
    return [...groups].map(([value, list]) => ({ value, count: list.length })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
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
  async remove(name, filter) {
    const db = load();
    db[name] = db[name].filter((d) => !matches(d, filter));
    save(db);
  },
  removeMedia: async () => {}, // Demo photos live inside the records.
  endSessions: async () => {}, // The demo keeps no list of sign-ins.
  // Sample accounts in the visitor's own browser: nothing here to protect.
  hashPassword: async (password) => `demo:${password}`,
  checkPassword: async (password, stored) => stored === `demo:${password}`,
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
