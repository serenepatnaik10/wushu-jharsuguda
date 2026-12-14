import AuditLog from '../models/AuditLog.js';
import PlatformSettings from '../models/PlatformSettings.js';

export const ATHLETE_SENSITIVE_FIELDS = [
  'dateOfBirth',
  'medicalNotes',
  'identityDocumentNote',
  'guardianContact'
];

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'tokenHash',
  'secret',
  'apiKey',
  'cookie',
  ...ATHLETE_SENSITIVE_FIELDS
]);

const CHANGE_TRACKED_SENSITIVE_FIELDS = [...ATHLETE_SENSITIVE_FIELDS, 'password', 'passwordHash'];

export const DEFAULT_AUDIT_RETENTION_DAYS = 365;

export function sanitizeAuditPayload(obj) {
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

export function getChangedSensitiveFields(before, after) {
  const changed = [];
  for (const field of CHANGE_TRACKED_SENSITIVE_FIELDS) {
    const beforeValue = before && typeof before === 'object' ? before[field] : undefined;
    const afterValue = after && typeof after === 'object' ? after[field] : undefined;
    if (beforeValue !== afterValue) changed.push(field);
  }
  return changed;
}

export function buildAuditNote(note, before, after) {
  const changed = getChangedSensitiveFields(before, after);
  const base = String(note || '').trim();
  if (changed.length === 0) return base;
  const marker = `Sensitive fields changed: ${changed.join(', ')}.`;
  return base ? `${base} ${marker}` : marker;
}

/**
 * Enforce the per-association auditRetentionDays setting. Each association's
 * logs expire after its configured retention; platform-scope logs (no
 * association) use the default retention. This system maintenance purge is
 * the retention mechanism (equivalent to a TTL index) and is the only path
 * that deletes audit rows; it uses the native collection API so the
 * append-only Mongoose guard for application code stays in place.
 */
export async function purgeExpiredAuditLogs(now = new Date()) {
  const settings = await PlatformSettings.find({})
    .select('associationId auditRetentionDays')
    .lean();
  let deleted = 0;
  const seen = new Set();
  for (const setting of settings) {
    const days = Number(setting.auditRetentionDays) > 0 ? Number(setting.auditRetentionDays) : DEFAULT_AUDIT_RETENTION_DAYS;
    const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const result = await AuditLog.collection.deleteMany({
      associationId: setting.associationId,
      createdAt: { $lt: cutoff }
    });
    deleted += result.deletedCount || 0;
    seen.add(String(setting.associationId));
  }
  const platformCutoff = new Date(now.getTime() - DEFAULT_AUDIT_RETENTION_DAYS * 24 * 60 * 60 * 1000);
  const platformResult = await AuditLog.collection.deleteMany({
    associationId: null,
    createdAt: { $lt: platformCutoff }
  });
  deleted += platformResult.deletedCount || 0;
  return deleted;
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
      note: buildAuditNote(note, before, after)
    });
  } catch (err) {
    // Audit write errors are logged without exposing secrets or crashing the primary transaction if non-fatal.
    console.error('AuditLog write error:', err.message);
  }
}
