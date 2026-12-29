import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { cloudinary } from './cloudinary.js';

/**
 * Storage port: save(tempPath, name) -> stored key, remove(key), publicUrl(key).
 * The key is the same for every driver, so files can move from one to another without touching the records.
 */
const drivers = {
  local: () => ({
    async save(tempPath, name) {
      await fs.mkdir(env.uploadDir, { recursive: true });
      await fs.copyFile(tempPath, path.join(env.uploadDir, name));
      return name;
    },
    remove: (key) => fs.rm(path.join(env.uploadDir, key), { force: true }),
    publicUrl: (key) => `/media/${key}`,
  }),
  cloudinary: () => cloudinary(env.cloudinaryUrl),
};

if (!Object.hasOwn(drivers, env.storageDriver)) throw new Error(`Unknown STORAGE_DRIVER "${env.storageDriver}"`);
const driver = drivers[env.storageDriver]();

export const storage = {
  ...driver,
  /** The temporary file is removed whatever happens. */
  save: (tempPath, name) => driver.save(tempPath, name).finally(() => fs.rm(tempPath, { force: true })),
};
