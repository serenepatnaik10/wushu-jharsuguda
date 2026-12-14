/**
 * Pure age & category calculation helpers.
 * Age is calculated strictly as of 1 January of `refYear` (configurable via Platform Settings).
 */

export const DEFAULT_AGE_RULES = {
  refYear: 2026,
  subJunior: { min: 6, max: 11 },
  junior: { min: 12, max: 17 },
  senior: { min: 18, max: 40 }
};

export function calcAgeAsOfJan1(dobInput, refYear = DEFAULT_AGE_RULES.refYear) {
  if (!dobInput) return null;
  const dobStr = typeof dobInput === 'string' ? dobInput.slice(0, 10) : new Date(dobInput).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dobStr)) return null;

  const [y, m, d] = dobStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    Number.isNaN(dt.getTime()) ||
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }

  let age = refYear - y;
  // On 1 January of refYear, only athletes born on Jan 1 have reached their birthday in refYear.
  if (m > 1 || d > 1) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

export function classifyAgeCategory(age, rules = DEFAULT_AGE_RULES) {
  if (age === null || age === undefined) return 'Needs Updating';
  if (age >= rules.subJunior.min && age <= rules.subJunior.max) return 'Sub-Junior';
  if (age >= rules.junior.min && age <= rules.junior.max) return 'Junior';
  if (age >= rules.senior.min && age <= rules.senior.max) return 'Senior';
  return 'Needs Updating';
}

export function isMinorByAge(age, rules = DEFAULT_AGE_RULES) {
  if (age === null || age === undefined) return true; // Err on side of protecting privacy when DOB missing
  return age < (rules.senior?.min ?? 18);
}

export function computeAthletePublicSummary(athlete, rules = DEFAULT_AGE_RULES) {
  const age = calcAgeAsOfJan1(athlete.dateOfBirth, rules.refYear);
  const computedCategory = classifyAgeCategory(age, rules);
  const minor = isMinorByAge(age, rules);
  const canShowPhoto = Boolean(athlete.athletePhoto) && (!minor || Boolean(athlete.publishConsent));

  return {
    id: String(athlete._id || athlete.id),
    fullName: athlete.fullName,
    centreName: athlete.centreName,
    primaryDiscipline: athlete.primaryDiscipline,
    computedCategory,
    publishConsent: Boolean(athlete.publishConsent),
    isDemo: Boolean(athlete.isDemo),
    // Never leak DOB, medical notes, identity docs, or contact details publicly.
    athletePhoto: canShowPhoto ? athlete.athletePhoto : '',
    athletePhotoAlt: canShowPhoto ? (athlete.athletePhotoAlt || athlete.fullName) : ''
  };
}
