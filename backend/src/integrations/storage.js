import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

/**
 * Storage port: save(tempPath, name) -> stored key, remove(key), publicUrl(key).
 * Only the local disk driver exists today. Cloudinary / S3 goes here before launch.
 */
const drivers = {
  local: {
    async save(tempPath, name) {
      await fs.mkdir(env.uploadDir, { recursive: true });
      const target = path.join(env.uploadDir, name);
      await fs.copyFile(tempPath, target);
      await fs.rm(tempPath, { force: true });
      return name;
    },
    remove: (key) => fs.rm(path.join(env.uploadDir, key), { force: true }),
    publicUrl: (key) => `/media/${key}`,
  },
};

export const storage = drivers[env.storageDriver];
if (!storage) throw new Error(`Unknown STORAGE_DRIVER "${env.storageDriver}"`);
