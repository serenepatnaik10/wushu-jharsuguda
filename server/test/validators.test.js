import { describe, expect, it } from 'vitest';
import { cmsSchemas, enquirySubmissionSchema, loginSchema } from '../src/shared/validators.js';

describe('loginSchema', () => {
  it('accepts valid credentials shape', () => {
    expect(loginSchema.safeParse({ email: 'a@b.org', password: 'secret1' }).success).toBe(true);
  });
  it('rejects invalid email and short password', () => {
    expect(loginSchema.safeParse({ email: 'nope', password: 'secret1' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.org', password: '12345' }).success).toBe(false);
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
