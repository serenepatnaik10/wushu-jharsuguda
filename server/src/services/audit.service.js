import AuditLog from '../models/AuditLog.js';

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'tokenHash',
  'secret',
  'apiKey',
  'cookie'
]);

function sanitizeAuditPayload(obj) {
  if (obj === null || obj === undefined) return undefined;
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeAuditPayload);

  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(k)) {
      out[k] = '[REDACTED]';
    } else {
      out[k] = sanitizeAuditPayload(v);
    }
  }
  return out;
}

/**
 * Append-only audit logging service.
 * Every create, edit, delete, hide/show, login, failed login, role/user/settings change calls this.
 */
export async function recordAudit({
  associationId = null,
  user = null,
  action,
  resourceType,
  resourceId = '',
  req = null,
  result = 'success',
  before = undefined,
  after = undefined,
  note = ''
}) {
  try {
    await AuditLog.create({
      associationId,
      userId: user?._id || user?.id || null,
      userName: user?.name || user?.email || 'anonymous',
      roleName: user?.roleName || user?.role?.name || 'Visitor',
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : '',
      ipAddress: req?.ip || req?.headers?.['x-forwarded-for'] || 'unknown',
      userAgent: req?.headers?.['user-agent'] || 'unknown',
      result,
      before: sanitizeAuditPayload(before),
      after: sanitizeAuditPayload(after),
      note
    });
  } catch (err) {
    // Audit write errors are logged without exposing secrets or crashing the primary transaction if non-fatal.
    console.error('AuditLog write error:', err.message);
  }
}
