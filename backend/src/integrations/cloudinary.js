import crypto from 'node:crypto';
import { openAsBlob } from 'node:fs';
import { AppError } from '../core/errors.js';

const FOLDER = 'merawall';
const VIDEO = /\.(mp4|mov|webm)$/;
/** Enough for a full screen, and far smaller than a phone's original. Applied before storing. */
const PHOTO_SIZE = 'c_limit,h_2400,w_2400';

/** Cloudinary's rule: the values in alphabetical order, then the secret, as SHA-1. */
export const sign = (params, secret) =>
  crypto.createHash('sha1').update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&') + secret).digest('hex');

/** `address` is CLOUDINARY_URL: cloudinary://key:secret@cloud */
export function cloudinary(address) {
  const { username: key, password: secret, hostname: cloud } = new URL(address);
  const place = (name) => ({ type: VIDEO.test(name) ? 'video' : 'image', id: `${FOLDER}/${name.replace(/\.\w+$/, '')}` });

  async function request(type, action, params, blob) {
    const signed = { ...params, timestamp: Math.floor(Date.now() / 1000) };
    const form = new FormData();
    for (const [k, v] of Object.entries({ ...signed, api_key: key, signature: sign(signed, secret) })) form.append(k, String(v));
    if (blob) form.append('file', blob);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${type}/${action}`, { method: 'POST', body: form, signal: AbortSignal.timeout(120_000) });
    const body = await res.json().catch(() => null);
    if (!res.ok) throw Object.assign(new Error(`Cloudinary answered ${res.status}: ${body?.error?.message ?? 'no details'}`), { status: res.status });
    return body;
  }
  /** Tried once more when the connection breaks. Safe, because the name is already fixed. */
  const steady = (...args) => request(...args).catch((err) => (err.status && err.status < 500 ? Promise.reject(err) : request(...args)));

  return {
    async save(tempPath, name) {
      const { type, id } = place(name);
      try {
        await steady(type, 'upload', { public_id: id, overwrite: 'false', ...(type === 'image' && { transformation: PHOTO_SIZE }) }, await openAsBlob(tempPath));
      } catch (err) {
        console.error('Upload failed:', err.message);
        // Cloudinary opens the picture itself, so it also finds files that only look like one.
        if (err.status === 400) throw new AppError(400, 'BAD_REQUEST', 'This photo or video could not be read. Please choose another one.');
        throw new AppError(502, 'STORAGE', 'The photos could not be saved. Please try again.');
      }
      return name;
    },
    async remove(name) {
      const { type, id } = place(name);
      await steady(type, 'destroy', { public_id: id, invalidate: 'true' });
    },
    /** Photos go out in the best format and quality for each browser; videos as they are. */
    publicUrl(name) {
      const { type } = place(name);
      return `https://res.cloudinary.com/${cloud}/${type}/upload/${type === 'image' ? 'f_auto,q_auto/' : ''}v1/${FOLDER}/${name}`;
    },
  };
}
