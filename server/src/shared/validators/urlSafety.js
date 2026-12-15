import { z } from 'zod';

const UNSAFE_URL_CHARS = /[\s\\\u0000-\u001f\u007f]/;

function hasUnsafeChars(value) {
  return UNSAFE_URL_CHARS.test(value);
}

/**
 * A URL is safe when it is empty (optional fields), a valid http(s) URL, or a
 * safe internal media path (/uploads/ or /images/). Unsafe schemes such as
 * javascript:, data:, and vbscript:, protocol-relative URLs, and malformed
 * values are rejected.
 */
export function isSafeUrl(value) {
  if (value === null || value === undefined) return true;
  const v = String(value).trim();
  if (v === '') return true;
  if (hasUnsafeChars(v)) return false;
  if (v.startsWith('//')) return false;
  if (v.startsWith('/')) {
    return v.startsWith('/uploads/') || v.startsWith('/images/');
  }
  try {
    const url = new URL(v);
    return (url.protocol === 'https:' || url.protocol === 'http:') && Boolean(url.hostname);
  } catch {
    return false;
  }
}

/**
 * Like isSafeUrl, but also allows any safe internal site path (for example
 * /dojos) used by internal link fields. Protocol-relative URLs are rejected.
 */
export function isSafeInternalLink(value) {
  if (value === null || value === undefined) return true;
  const v = String(value).trim();
  if (v === '') return true;
  if (hasUnsafeChars(v)) return false;
  if (v.startsWith('//')) return false;
  if (v.startsWith('/')) return true;
  try {
    const url = new URL(v);
    return (url.protocol === 'https:' || url.protocol === 'http:') && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export const safeUrl = (message = 'URL must be a valid http(s) URL or a safe internal path (/uploads/ or /images/).') => z.string().trim().refine(isSafeUrl, message);

export const safeInternalLink = (message = 'Link must be a valid http(s) URL or a safe internal path starting with /.') => z.string().trim().refine(isSafeInternalLink, message);
