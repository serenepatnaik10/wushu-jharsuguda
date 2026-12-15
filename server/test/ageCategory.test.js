import { describe, expect, it } from 'vitest';
import { calcAgeAsOfJan1, classifyAgeCategory, computeAthletePublicSummary, DEFAULT_AGE_RULES } from '../src/shared/ageCategory.js';

describe('calcAgeAsOfJan1 (age as of 1 January of refYear)', () => {
  it('turns N on Jan 1 when born Jan 1', () => {
    // Born 1 Jan 2014 → age 12 on 1 Jan 2026.
    expect(calcAgeAsOfJan1('2014-01-01', 2026)).toBe(12);
  });

  it('has not yet had the birthday when born after Jan 1', () => {
    // Born 2 Jan 2014 → still 11 on 1 Jan 2026.
    expect(calcAgeAsOfJan1('2014-01-02', 2026)).toBe(11);
    // Born 31 Dec 2014 → 11 on 1 Jan 2026.
    expect(calcAgeAsOfJan1('2014-12-31', 2026)).toBe(11);
  });

  it('returns null for missing or invalid DOB', () => {
    expect(calcAgeAsOfJan1('', 2026)).toBeNull();
    expect(calcAgeAsOfJan1(null, 2026)).toBeNull();
    expect(calcAgeAsOfJan1('not-a-date', 2026)).toBeNull();
    expect(calcAgeAsOfJan1('2026-02-30', 2026)).toBeNull();
  });
});

describe('classifyAgeCategory with default rules (6-11 / 12-17 / 18-40)', () => {
  it('classifies each band and boundaries', () => {
    expect(classifyAgeCategory(6, DEFAULT_AGE_RULES)).toBe('Sub-Junior');
    expect(classifyAgeCategory(11, DEFAULT_AGE_RULES)).toBe('Sub-Junior');
    expect(classifyAgeCategory(12, DEFAULT_AGE_RULES)).toBe('Junior');
    expect(classifyAgeCategory(17, DEFAULT_AGE_RULES)).toBe('Junior');
    expect(classifyAgeCategory(18, DEFAULT_AGE_RULES)).toBe('Senior');
    expect(classifyAgeCategory(40, DEFAULT_AGE_RULES)).toBe('Senior');
  });

  it('falls back to Needs Updating outside bands or without age', () => {
    expect(classifyAgeCategory(5, DEFAULT_AGE_RULES)).toBe('Needs Updating');
    expect(classifyAgeCategory(41, DEFAULT_AGE_RULES)).toBe('Needs Updating');
    expect(classifyAgeCategory(null, DEFAULT_AGE_RULES)).toBe('Needs Updating');
  });
});

describe('computeAthletePublicSummary privacy', () => {
  const base = {
    _id: 'athlete1',
    fullName: 'Test Athlete',
    centreName: 'Jharsuguda Martial Arts Academy',
    primaryDiscipline: 'Taolu',
    athletePhoto: '/images/avatar-athlete.svg',
    athletePhotoAlt: 'Test Athlete photo',
  };

  it('never exposes DOB or private fields', () => {
    const pub = computeAthletePublicSummary({ ...base, dateOfBirth: '2012-05-01', medicalNotes: 'secret', guardianContact: 'secret' }, DEFAULT_AGE_RULES);
    expect(pub.dateOfBirth).toBeUndefined();
    expect(pub.medicalNotes).toBeUndefined();
    expect(pub.guardianContact).toBeUndefined();
    expect(pub.computedCategory).toBe('Junior');
  });

  it('hides minor photos without publish consent, shows with consent', () => {
    const minor = { ...base, dateOfBirth: '2016-03-01', publishConsent: false };
    expect(computeAthletePublicSummary(minor, DEFAULT_AGE_RULES).athletePhoto).toBe('');

    const consented = { ...base, dateOfBirth: '2016-03-01', publishConsent: true };
    expect(computeAthletePublicSummary(consented, DEFAULT_AGE_RULES).athletePhoto).toBe(base.athletePhoto);
  });

  it('hides photos of any athlete without publish consent, shows adult photos with consent', () => {
    const adult = { ...base, dateOfBirth: '2000-01-01', publishConsent: false };
    expect(computeAthletePublicSummary(adult, DEFAULT_AGE_RULES).athletePhoto).toBe('');

    const consentedAdult = { ...base, dateOfBirth: '2000-01-01', publishConsent: true };
    expect(computeAthletePublicSummary(consentedAdult, DEFAULT_AGE_RULES).athletePhoto).toBe(base.athletePhoto);
  });
});
