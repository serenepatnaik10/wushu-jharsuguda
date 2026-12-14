const UNSAFE_URL_CHARS = /[\s\\\u0000-\u001f\u007f]/;

/**
 * Return the URL only when it is safe to place in an href/src attribute:
 * a valid http(s) URL or a safe internal path starting with a single '/'.
 * Unsafe schemes (javascript:, data:, vbscript:, ...), protocol-relative
 * URLs, whitespace/backslash/control characters, and malformed values
 * return ''.
 */
export function safeUrl(value) {
  if (value === null || value === undefined) return '';
  const v = String(value).trim();
  if (v === '') return '';
  if (UNSAFE_URL_CHARS.test(v)) return '';
  if (v.startsWith('//')) return '';
  if (v.startsWith('/')) return v;
  try {
    const url = new URL(v);
    if ((url.protocol === 'https:' || url.protocol === 'http:') && url.hostname) return v;
  } catch {
    // malformed URL
  }
  return '';
}
