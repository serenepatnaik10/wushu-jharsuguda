import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/models/AuditLog.js', () => ({
  default: {
    create: vi.fn(async () => ({})),
    collection: {
      deleteMany: vi.fn(async () => ({ deletedCount: 3 }))
    }
  }
}));

vi.mock('../src/models/PlatformSettings.js', () => ({
  default: {
    find: vi.fn(() => ({
      select: vi.fn(() => ({
        lean: vi.fn(async () => [
          { associationId: 'assoc-1', auditRetentionDays: 30 },
          { associationId: 'assoc-2', auditRetentionDays: 365 }
        ])
      }))
    }))
  }
}));

const { default: AuditLog } = await import('../src/models/AuditLog.js');
const { escapeRegExp, parseAuditDateFilter } = await import(
  '../src/modules/platform/platform.routes.js'
);
const {
  buildAuditNote,
  getChangedSensitiveFields,
  purgeExpiredAuditLogs,
  recordAudit,
  sanitizeAuditPayload
} = await import('../src/services/audit.service.js');

const SECRET_NOTE = 'LIVESECRET inhaler asthma plan xyzzy';
const SECRET_DOB = '2012-04-05';
const SECRET_GUARDIAN = 'guardian-secret-phone-999';
const SECRET_DOC = 'AADHAAR-DEMO-1234';

const athleteBefore = {
  fullName: 'Test Athlete',
  dateOfBirth: SECRET_DOB,
  medicalNotes: 'old note visible only to athletes.view',
  identityDocumentNote: SECRET_DOC,
  guardianContact: SECRET_GUARDIAN
};
const athleteAfter = { ...athleteBefore, medicalNotes: SECRET_NOTE };

beforeEach(() => {
  vi.clearAllMocks();
  AuditLog.collection.deleteMany.mockResolvedValue({ deletedCount: 3 });
});

describe('audit snapshot redaction', () => {
  it('redacts all sensitive athlete fields and keeps other fields', () => {
    const sanitized = sanitizeAuditPayload({ before: athleteBefore, after: athleteAfter });
    const json = JSON.stringify(sanitized);
    expect(json).not.toContain(SECRET_NOTE);
    expect(json).not.toContain(SECRET_DOB);
    expect(json).not.toContain(SECRET_GUARDIAN);
    expect(json).not.toContain(SECRET_DOC);
    expect(json).not.toContain('old note visible');
    expect(sanitized.before.medicalNotes).toBe('[REDACTED]');
    expect(sanitized.after.dateOfBirth).toBe('[REDACTED]');
    expect(sanitized.after.identityDocumentNote).toBe('[REDACTED]');
    expect(sanitized.after.guardianContact).toBe('[REDACTED]');
    expect(sanitized.after.fullName).toBe('Test Athlete');
  });

  it('reports only the sensitive fields that changed', () => {
    expect(getChangedSensitiveFields(athleteBefore, athleteAfter)).toEqual(['medicalNotes']);
    expect(getChangedSensitiveFields(athleteBefore, athleteBefore)).toEqual([]);
    expect(getChangedSensitiveFields(undefined, athleteAfter)).toContain('medicalNotes');
    expect(getChangedSensitiveFields(undefined, athleteAfter)).toContain('dateOfBirth');
  });

  it('records that a sensitive field changed without storing values', () => {
    expect(buildAuditNote('', athleteBefore, athleteAfter)).toBe(
      'Sensitive fields changed: medicalNotes.'
    );
    expect(buildAuditNote('manual note', athleteBefore, athleteAfter)).toBe(
      'manual note Sensitive fields changed: medicalNotes.'
    );
    expect(buildAuditNote('manual note', athleteBefore, athleteBefore)).toBe('manual note');
  });

  it('recordAudit stores only redacted snapshots plus the changed-field marker', async () => {
    await recordAudit({
      action: 'athletes.edit',
      resourceType: 'athletes',
      resourceId: 'athlete-1',
      user: { _id: 'user-1', name: 'Editor', email: 'editor@example.com', roleName: 'Platform Admin' },
      before: athleteBefore,
      after: athleteAfter
    });
    expect(AuditLog.create).toHaveBeenCalledTimes(1);
    const stored = AuditLog.create.mock.calls[0][0];
    const json = JSON.stringify(stored);
    expect(json).not.toContain(SECRET_NOTE);
    expect(json).not.toContain(SECRET_DOB);
    expect(json).not.toContain(SECRET_GUARDIAN);
    expect(stored.note).toBe('Sensitive fields changed: medicalNotes.');
    expect(stored.before.medicalNotes).toBe('[REDACTED]');
    expect(stored.after.medicalNotes).toBe('[REDACTED]');
  });
});

describe('audit retention purge', () => {
  it('deletes per-association entries older than auditRetentionDays and platform entries older than the default', async () => {
    const deleted = await purgeExpiredAuditLogs(new Date('2026-01-31T00:00:00Z'));
    expect(deleted).toBe(9);
    const calls = AuditLog.collection.deleteMany.mock.calls.map(([filter]) => filter);
    expect(calls).toHaveLength(3);
    const assoc1 = calls.find((c) => c.associationId === 'assoc-1');
    const assoc2 = calls.find((c) => c.associationId === 'assoc-2');
    const platform = calls.find((c) => c.associationId === null);
    expect(assoc1.createdAt.$lt.toISOString()).toBe('2026-01-01T00:00:00.000Z');
    expect(assoc2.createdAt.$lt.toISOString()).toBe('2025-01-31T00:00:00.000Z');
    expect(platform.createdAt.$lt.toISOString()).toBe('2025-01-31T00:00:00.000Z');
  });
});

describe('audit filter hardening', () => {
  it('escapes regex metacharacters in user/action filters', () => {
    const escaped = escapeRegExp('a+b.*[0](x)');
    expect(escaped).toContain('\\+');
    expect(escaped).toContain('\\.');
    const re = new RegExp(escaped, 'i');
    expect(re.test('prefix a+b.*[0](x) suffix')).toBe(true);
    expect(re.test('prefix aaab0x suffix')).toBe(false);
  });

  it('rejects invalid from/to dates with a clear 400 AppError', () => {
    expect(() => parseAuditDateFilter('not-a-date', 'from')).toThrow(/Invalid "from" date filter/);
    try {
      parseAuditDateFilter('2026-13-40', 'to');
      throw new Error('should have thrown');
    } catch (err) {
      expect(err.statusCode).toBe(400);
      expect(err.message).toMatch(/Invalid "to" date filter/);
    }
    expect(parseAuditDateFilter('2026-01-01', 'from')).toBeInstanceOf(Date);
    expect(parseAuditDateFilter('', 'from')).toBeNull();
    expect(parseAuditDateFilter(undefined, 'to')).toBeNull();
  });
});
