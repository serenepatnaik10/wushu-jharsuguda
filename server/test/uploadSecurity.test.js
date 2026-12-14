import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import {
  buildCloudinarySignature,
  createCloudinaryUploadParams,
  detectFileType,
  uploadFile,
  validateUploadFile
} from '../src/services/storage.service.js';

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
const WEBP = Buffer.concat([
  Buffer.from('RIFF', 'ascii'),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from('WEBPVP8 ', 'ascii')
]);
const PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n', 'ascii');
const SVG = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script></svg>',
  'utf8'
);
const TEXT = Buffer.from('hello, this is plain text not an image', 'utf8');

function file(buffer, mimetype, originalname, extra = {}) {
  return { buffer, mimetype, originalname, size: buffer.length, ...extra };
}

const originalEnv = {
  storageProvider: env.storageProvider,
  cloudinaryCloudName: env.cloudinaryCloudName,
  cloudinaryApiKey: env.cloudinaryApiKey,
  cloudinaryApiSecret: env.cloudinaryApiSecret
};

afterEach(() => {
  Object.assign(env, originalEnv);
  vi.unstubAllGlobals();
});

describe('detectFileType (magic bytes)', () => {
  it('detects JPG, PNG, WebP, and PDF from signatures', () => {
    expect(detectFileType(JPEG)).toBe('jpeg');
    expect(detectFileType(PNG)).toBe('png');
    expect(detectFileType(WEBP)).toBe('webp');
    expect(detectFileType(PDF)).toBe('pdf');
  });

  it('detects SVG markup and returns null for plain text', () => {
    expect(detectFileType(SVG)).toBe('svg');
    expect(detectFileType(TEXT)).toBeNull();
  });
});

describe('validateUploadFile', () => {
  it('rejects SVG uploads', () => {
    const res = validateUploadFile(file(SVG, 'image/svg+xml', 'evil.svg'));
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/SVG uploads are not allowed/);
  });

  it('rejects a plain text file renamed to .png', () => {
    const res = validateUploadFile(file(TEXT, 'image/png', 'notes.png'));
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/Unsupported file type/);
  });

  it('rejects content that does not match the claimed mimetype', () => {
    const res = validateUploadFile(file(JPEG, 'image/png', 'photo.png'));
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/does not match its claimed type/);
  });

  it('rejects content that does not match the file extension', () => {
    const res = validateUploadFile(file(PNG, 'image/png', 'photo.jpg'));
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/does not match its file extension/);
  });

  it('rejects unsupported extensions', () => {
    const res = validateUploadFile(file(PNG, 'image/png', 'photo.exe'));
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/Unsupported file type/);
  });

  it.each([
    ['jpeg', JPEG, 'image/jpeg', 'photo.jpg', 'image/jpeg'],
    ['jpeg', JPEG, 'image/jpeg', 'photo.jpeg', 'image/jpeg'],
    ['png', PNG, 'image/png', 'photo.png', 'image/png'],
    ['webp', WEBP, 'image/webp', 'photo.webp', 'image/webp'],
    ['pdf', PDF, 'application/pdf', 'document.pdf', 'application/pdf']
  ])('accepts a valid %s file', (type, buffer, mimetype, name, expectedMime) => {
    const res = validateUploadFile(file(buffer, mimetype, name));
    expect(res.valid).toBe(true);
    expect(res.detectedType).toBe(type);
    expect(res.mimeType).toBe(expectedMime);
  });

  it('does not trust the browser mimetype when the signature is valid', () => {
    const res = validateUploadFile(file(PNG, 'application/octet-stream', 'photo.png'));
    expect(res.valid).toBe(true);
    expect(res.detectedType).toBe('png');
  });

  it('keeps the size limit', () => {
    const res = validateUploadFile(
      file(PNG, 'image/png', 'big.png', { size: env.maxUploadBytes + 1 })
    );
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/exceeds maximum size/);
  });
});

describe('Cloudinary signed uploads', () => {
  it('builds the documented SHA1 signature from sorted params plus secret', () => {
    const expected = crypto
      .createHash('sha1')
      .update('folder=jdwa/cms&timestamp=123secret123')
      .digest('hex');
    expect(buildCloudinarySignature({ timestamp: 123, folder: 'jdwa/cms' }, 'secret123')).toBe(
      expected
    );
  });

  it('creates signed params without exposing the secret', () => {
    const params = createCloudinaryUploadParams('jdwa/cms', 'key123', 'secret123');
    expect(params.api_key).toBe('key123');
    expect(params.folder).toBe('jdwa/cms');
    expect(typeof params.timestamp).toBe('number');
    const expected = crypto
      .createHash('sha1')
      .update(`folder=jdwa/cms&timestamp=${params.timestamp}secret123`)
      .digest('hex');
    expect(params.signature).toBe(expected);
    expect(JSON.stringify(params)).not.toContain('secret123');
  });

  it('uploadFile sends a signed request (no upload_preset, secret stays server-side)', async () => {
    env.storageProvider = 'cloudinary';
    env.cloudinaryCloudName = 'demo';
    env.cloudinaryApiKey = 'key123';
    env.cloudinaryApiSecret = 'secret123';

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        public_id: 'jdwa/general/abc',
        secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/jdwa/general/abc.png'
      })
    });
    vi.stubGlobal('fetch', fetchMock);

    const uploaded = await uploadFile(file(PNG, 'image/png', 'photo.png'), 'general');
    expect(uploaded.storageKey).toBe('cloudinary:jdwa/general/abc');
    expect(uploaded.mimeType).toBe('image/png');

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain('cloudinary.com/v1_1/demo/auto/upload');
    const form = options.body;
    expect(form.get('upload_preset')).toBeNull();
    expect(form.get('api_key')).toBe('key123');
    expect(form.get('folder')).toBe('jdwa/general');
    const timestamp = form.get('timestamp');
    expect(timestamp).toBeTruthy();
    const expected = crypto
      .createHash('sha1')
      .update(`folder=jdwa/general&timestamp=${timestamp}secret123`)
      .digest('hex');
    expect(form.get('signature')).toBe(expected);
    expect(form.get('file').type).toBe('image/png');
  });

  it('forces PDF downloads from Cloudinary with fl_attachment', async () => {
    env.storageProvider = 'cloudinary';
    env.cloudinaryCloudName = 'demo';
    env.cloudinaryApiKey = 'key123';
    env.cloudinaryApiSecret = 'secret123';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          public_id: 'jdwa/general/doc',
          secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/jdwa/general/doc.pdf'
        })
      })
    );
    const uploaded = await uploadFile(file(PDF, 'application/pdf', 'doc.pdf'), 'general');
    expect(uploaded.url).toContain('/upload/fl_attachment/');
  });
});

describe('local uploadFile + PDF serving', () => {
  it('rejects SVG through uploadFile', async () => {
    await expect(uploadFile(file(SVG, 'image/svg+xml', 'evil.svg'))).rejects.toThrow(
      /SVG uploads are not allowed/
    );
  });

  it('stores a valid PNG locally', async () => {
    const uploaded = await uploadFile(file(PNG, 'image/png', 'photo.png'), 'general');
    expect(uploaded.mimeType).toBe('image/png');
    expect(uploaded.url).toMatch(/^\/uploads\/general\/.*\.png$/);
    const onDisk = path.resolve(env.uploadDir, uploaded.storageKey.slice('local:'.length));
    await expect(fs.readFile(onDisk)).resolves.toEqual(PNG);
    await fs.rm(onDisk, { force: true });
  });

  it('serves locally stored PDFs with Content-Disposition: attachment', async () => {
    const dir = path.join(env.uploadDir, 'attachment-test');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'notice.pdf'), PDF);
    try {
      const app = createApp();
      const res = await request(app).get('/uploads/attachment-test/notice.pdf');
      expect(res.status).toBe(200);
      expect(res.headers['content-disposition']).toBe('attachment');
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
});
