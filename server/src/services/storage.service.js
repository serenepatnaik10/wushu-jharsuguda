import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

const TYPE_BY_EXTENSION = {
  '.jpg': 'jpeg',
  '.jpeg': 'jpeg',
  '.png': 'png',
  '.webp': 'webp',
  '.pdf': 'pdf'
};

const TYPE_BY_MIME = {
  'image/jpeg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'application/pdf': 'pdf'
};

const MIME_BY_TYPE = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  pdf: 'application/pdf'
};

const EXT_BY_TYPE = {
  jpeg: '.jpg',
  png: '.png',
  webp: '.webp',
  pdf: '.pdf'
};

function startsWithBytes(buffer, bytes, offset = 0) {
  if (!buffer || buffer.length < offset + bytes.length) return false;
  return bytes.every((b, i) => buffer[offset + i] === b);
}

function looksLikeSvg(buffer) {
  const text = buffer.subarray(0, 1024).toString('utf8');
  const withoutBom = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const head = withoutBom.trimStart().toLowerCase();
  return head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'));
}

/**
 * Identify a file type from its actual magic bytes. The browser-provided
 * mimetype is never trusted for this decision.
 */
export function detectFileType(buffer) {
  if (!buffer || buffer.length === 0) return null;
  if (startsWithBytes(buffer, [0xff, 0xd8, 0xff])) return 'jpeg';
  if (startsWithBytes(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  if (
    startsWithBytes(buffer, [0x52, 0x49, 0x46, 0x46]) &&
    startsWithBytes(buffer, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return 'webp';
  }
  if (startsWithBytes(buffer, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'pdf';
  if (looksLikeSvg(buffer)) return 'svg';
  return null;
}

export function validateUploadFile(file) {
  if (!file || !file.buffer || file.buffer.length === 0) {
    return { valid: false, message: 'No file provided.' };
  }
  if (file.size > env.maxUploadBytes) {
    return { valid: false, message: `File exceeds maximum size of ${Math.round(env.maxUploadBytes / (1024 * 1024))} MB.` };
  }

  const detectedType = detectFileType(file.buffer);
  if (detectedType === 'svg') {
    return { valid: false, message: 'SVG uploads are not allowed.' };
  }
  if (!detectedType) {
    return { valid: false, message: 'Unsupported file type. Allowed: JPG, PNG, WebP, PDF.' };
  }

  const claimedType = TYPE_BY_MIME[String(file.mimetype || '').toLowerCase()] || null;
  if (claimedType && claimedType !== detectedType) {
    return { valid: false, message: 'File content does not match its claimed type.' };
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  if (ext) {
    const extType = TYPE_BY_EXTENSION[ext];
    if (!extType) {
      return { valid: false, message: 'Unsupported file type. Allowed: JPG, PNG, WebP, PDF.' };
    }
    if (extType !== detectedType) {
      return { valid: false, message: 'File content does not match its file extension.' };
    }
  }

  return { valid: true, detectedType, mimeType: MIME_BY_TYPE[detectedType] };
}

/**
 * Build the signed-upload parameters for Cloudinary on the server.
 * The API secret is read from the environment only and never leaves the server;
 * the returned signature is safe to send with the upload request.
 */
export function buildCloudinarySignature(params, apiSecret) {
  const stringToSign =
    Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, value]) => `${key}=${value}`)
      .join('&') + apiSecret;
  return crypto.createHash('sha1').update(stringToSign).digest('hex');
}

export function createCloudinaryUploadParams(folder, apiKey = env.cloudinaryApiKey, apiSecret = env.cloudinaryApiSecret) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signedParams = { folder, timestamp };
  return {
    api_key: apiKey,
    timestamp,
    folder,
    signature: buildCloudinarySignature(signedParams, apiSecret)
  };
}

function isCloudinaryConfigured() {
  return Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);
}

function withPdfAttachment(url) {
  return url.replace('/upload/', '/upload/fl_attachment/');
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

  const ext = EXT_BY_TYPE[check.detectedType];
  const safeFolder = String(folder).replace(/[^a-zA-Z0-9_-]/g, '');
  const fileKey = `${safeFolder}/${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;

  if (env.storageProvider === 'cloudinary') {
    if (!isCloudinaryConfigured()) {
      throw new Error('Cloudinary storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET on the server.');
    }
    const cloudFolder = `jdwa/${safeFolder}`;
    const signed = createCloudinaryUploadParams(cloudFolder);
    const formData = new FormData();
    formData.append('file', new Blob([file.buffer], { type: check.mimeType }), file.originalname);
    formData.append('api_key', signed.api_key);
    formData.append('timestamp', String(signed.timestamp));
    formData.append('folder', signed.folder);
    formData.append('signature', signed.signature);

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
      url: check.detectedType === 'pdf' ? withPdfAttachment(payload.secure_url) : payload.secure_url,
      mimeType: check.mimeType,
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
    mimeType: check.mimeType,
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
