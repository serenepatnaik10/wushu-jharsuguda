import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'application/pdf'
]);

const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
  'application/pdf': '.pdf'
};

export function validateUploadFile(file) {
  if (!file) {
    return { valid: false, message: 'No file provided.' };
  }
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return { valid: false, message: 'Unsupported file type. Allowed: JPG, PNG, WebP, SVG, PDF.' };
  }
  if (file.size > env.maxUploadBytes) {
    return { valid: false, message: `File exceeds maximum size of ${Math.round(env.maxUploadBytes / (1024 * 1024))} MB.` };
  }
  return { valid: true };
}

/**
 * Vendor-independent storage adapter.
 * Stores provider-neutral storage IDs and resolves public URLs via resolveFileUrl().
 */
export async function uploadFile(file, folder = 'general') {
  const check = validateUploadFile(file);
  if (!check.valid) {
    throw new Error(check.message);
  }

  const ext = EXT_BY_MIME[file.mimetype] || path.extname(file.originalname || '') || '.bin';
  const safeFolder = String(folder).replace(/[^a-zA-Z0-9_-]/g, '');
  const fileKey = `${safeFolder}/${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;

  if (env.storageProvider === 'cloudinary' && env.cloudinaryCloudName && env.cloudinaryUploadPreset) {
    const formData = new FormData();
    formData.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname);
    formData.append('upload_preset', env.cloudinaryUploadPreset);
    formData.append('folder', `jdwa/${safeFolder}`);

    const resp = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.cloudinaryCloudName)}/auto/upload`,
      { method: 'POST', body: formData }
    );
    if (!resp.ok) {
      throw new Error('Remote media upload failed.');
    }
    const payload = await resp.json();
    return {
      storageKey: `cloudinary:${payload.public_id}`,
      url: payload.secure_url,
      mimeType: file.mimetype,
      size: file.size
    };
  }

  // Default local disk adapter
  const targetPath = path.resolve(env.uploadDir, fileKey);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, file.buffer);

  return {
    storageKey: `local:${fileKey}`,
    url: resolveFileUrl(`local:${fileKey}`),
    mimeType: file.mimetype,
    size: file.size
  };
}

export function resolveFileUrl(storageKeyOrUrl) {
  if (!storageKeyOrUrl) return '';
  if (storageKeyOrUrl.startsWith('http://') || storageKeyOrUrl.startsWith('https://') || storageKeyOrUrl.startsWith('/')) {
    return storageKeyOrUrl;
  }
  if (storageKeyOrUrl.startsWith('local:')) {
    return `/uploads/${storageKeyOrUrl.slice('local:'.length)}`;
  }
  if (storageKeyOrUrl.startsWith('cloudinary:') && env.cloudinaryCloudName) {
    const pubId = storageKeyOrUrl.slice('cloudinary:'.length);
    return `https://res.cloudinary.com/${encodeURIComponent(env.cloudinaryCloudName)}/image/upload/${pubId}`;
  }
  return storageKeyOrUrl;
}
