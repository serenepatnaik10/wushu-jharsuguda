import { describe, expect, it } from 'vitest';
import { MIN_PASSWORD_LENGTH, changePasswordSchema, cmsSchemas, createUserSchema, enquirySubmissionSchema, loginSchema, updateUserSchema } from '../src/shared/validators.js';

describe('loginSchema', () => {
  it('accepts valid credentials shape', () => {
    expect(loginSchema.safeParse({ email: 'a@b.org', password: 'secret12345' }).success).toBe(true);
  });
  it('rejects invalid email and short password', () => {
    expect(loginSchema.safeParse({ email: 'nope', password: 'secret12345' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.org', password: '12345' }).success).toBe(false);
  });
});

describe('shared password policy (minimum 10, separate from the 12-character seed rule)', () => {
  const nineChars = '123456789';
  const tenChars = '1234567890';

  it('exports one consistent minimum length', () => {
    expect(MIN_PASSWORD_LENGTH).toBe(10);
  });

  it('applies the same minimum to sign-in, creation, update and change-password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.org', password: nineChars }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.org', password: tenChars }).success).toBe(true);
    expect(createUserSchema.safeParse({ name: 'New Person', email: 'n@b.org', password: nineChars, roleId: 'r1' }).success).toBe(false);
    expect(createUserSchema.safeParse({ name: 'New Person', email: 'n@b.org', password: tenChars, roleId: 'r1' }).success).toBe(true);
    expect(updateUserSchema.safeParse({ password: nineChars }).success).toBe(false);
    expect(updateUserSchema.safeParse({ password: tenChars }).success).toBe(true);
    expect(changePasswordSchema.safeParse({ currentPassword: 'old', newPassword: nineChars }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ currentPassword: 'old', newPassword: tenChars }).success).toBe(true);
  });
});

describe('enquirySubmissionSchema (config-governed required fields)', () => {
  it('accepts an empty payload at base-shape level (handler enforces config)', () => {
    expect(enquirySubmissionSchema.safeParse({}).success).toBe(true);
  });
  it('rejects a malformed email when one is provided', () => {
    expect(enquirySubmissionSchema.safeParse({ email: 'not-an-email' }).success).toBe(false);
    expect(enquirySubmissionSchema.safeParse({ email: 'visitor@example.com' }).success).toBe(true);
  });
});

describe('cmsSchemas round-trip shapes', () => {
  it('hero accepts stripPhotographs photo items and registration label', () => {
    const parsed = cmsSchemas.hero.safeParse({
      topTagline: 'X',
      headlineLine1: 'A',
      headlineLine2: 'B',
      associationSubtitle: 'JDWA',
      introDescription: 'Intro',
      heroPhotoAlt: 'Alt',
      stripLocationLabel: 'L',
      stripDisciplinesLabel: 'D',
      stripMottoLabel: 'M',
      primaryButtonLabel: 'Go',
      primaryButtonLink: '/dojos',
      registrationButtonLabel: 'Register / Enquire',
      stripPhotographs: [{ url: '/images/x.svg', title: 'T', description: 'D', alt: 'A' }],
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data.stripPhotographs).toHaveLength(1);
    expect(parsed.data.registrationButtonLabel).toBe('Register / Enquire');
  });

  it('athletes accepts YYYY-MM-DD DOB and rejects other formats', () => {
    const base = {
      fullName: 'Test Athlete',
      centreName: 'Jharsuguda Martial Arts Academy',
      primaryDiscipline: 'Sanda',
      publishConsent: false,
    };
    expect(cmsSchemas.athletes.safeParse({ ...base, dateOfBirth: '2010-05-14' }).success).toBe(true);
    expect(cmsSchemas.athletes.safeParse({ ...base, dateOfBirth: '14/05/2010' }).success).toBe(false);
  });

  it('ticker accepts optional start/end dates', () => {
    const parsed = cmsSchemas.ticker.safeParse({
      tag: 'Championship',
      message: 'District Championship registrations open',
      clickAction: 'Open page',
      linkedRecordId: '/news',
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });
    expect(parsed.success).toBe(true);
  });

  it('every CMS section has a schema (no missing registry entries)', () => {
    const expected = [
      'hero',
      'homerules',
      'ticker',
      'about',
      'members',
      'coaches',
      'athletes',
      'dojos',
      'sessions',
      'traininghub',
      'achievements',
      'medals',
      'championships',
      'awards',
      'medalstats',
      'certificates',
      'affiliations',
      'sportsbodies',
      'partners',
      'sponsors',
      'news',
      'photos',
      'videos',
      'albums',
      'contact',
      'map',
      'enquiryform',
      'faqs',
      'quiz',
    ];
    for (const key of expected) {
      expect(cmsSchemas[key], `missing schema: ${key}`).toBeDefined();
    }
  });
});
