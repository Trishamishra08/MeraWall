import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import multer from 'multer';
import { MEDIA_LIMITS, PHOTO_SLOTS } from '@merawall/shared';
import { badRequest } from '../../core/errors.js';
import { storage } from '../../integrations/storage.js';

/** Trust the file's own bytes, not the name or type the client claims. */
export function sniff(buf) {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { kind: 'photo', ext: 'jpg' };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { kind: 'photo', ext: 'png' };
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return { kind: 'photo', ext: 'webp' };
  if (buf.toString('latin1', 4, 8) === 'ftyp') {
    const brand = buf.toString('latin1', 8, 12);
    if (/^(hei|hev|mif1|msf1|avif)/.test(brand)) return null; // HEIC/AVIF photos share this container
    return { kind: 'video', ext: brand === 'qt  ' ? 'mov' : 'mp4' };
  }
  if (buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return { kind: 'video', ext: 'webm' };
  return null;
}

export const wallUpload = multer({
  storage: multer.diskStorage({
    destination: os.tmpdir(),
    filename: (_req, _file, cb) => cb(null, `merawall-${crypto.randomUUID()}`),
  }),
  limits: { fileSize: MEDIA_LIMITS.videoBytes, files: 4, fields: 2, fieldSize: 64 * 1024 },
}).fields([...PHOTO_SLOTS.map((s) => ({ name: s.key, maxCount: 1 })), { name: 'video', maxCount: 1 }]);

export async function discardTemp(files = {}) {
  await Promise.all(Object.values(files).flat().map((f) => fs.rm(f.path, { force: true })));
}

async function detect(file) {
  const handle = await fs.open(file.path);
  try {
    const { buffer } = await handle.read(Buffer.alloc(16), 0, 16, 0);
    return sniff(buffer);
  } finally {
    await handle.close();
  }
}

export async function inspectWallFiles(files = {}) {
  const errors = {};
  const checked = [];
  for (const { key, label } of PHOTO_SLOTS) {
    const file = files[key]?.[0];
    const type = file && (await detect(file));
    if (!file) errors[key] = `${label} is required`;
    else if (type?.kind !== 'photo') errors[key] = 'Use a JPG, PNG or WebP photo';
    else if (file.size > MEDIA_LIMITS.photoBytes) errors[key] = 'Photo must be under 10 MB';
    else checked.push({ slot: key, path: file.path, ...type });
  }
  const video = files.video?.[0];
  if (video) {
    const type = await detect(video);
    if (type?.kind !== 'video') errors.video = 'Use an MP4, MOV or WebM video';
    else checked.push({ slot: 'video', path: video.path, ...type });
  }
  if (Object.keys(errors).length) throw badRequest('Please check your photos and video', errors);
  return checked;
}

/** Random names: media links are shareable but cannot be guessed. */
export async function storeWallFiles(checked) {
  const stored = [];
  try {
    for (const { slot, path, kind, ext } of checked) {
      stored.push({ slot, kind, key: await storage.save(path, `${crypto.randomUUID()}.${ext}`) });
    }
    return stored;
  } catch (err) {
    await removeMedia(stored);
    throw err;
  }
}

export const removeMedia = (media) => Promise.all(media.map((m) => storage.remove(m.key)));
export const toMediaView = (m) => ({ slot: m.slot, kind: m.kind, url: storage.publicUrl(m.key) });
