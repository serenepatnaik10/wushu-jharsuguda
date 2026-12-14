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

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email address is required.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
});

// Base shape only: which fields are required depends on EnquiryFormConfig
// (fullNameEnabled / emailEnabled / messageEnabled), enforced in the enquiry handler.
export const enquirySubmissionSchema = z.object({
  fullName: z.string().trim().max(120).optional().default(''),
  email: z
    .string()
    .trim()
    .max(160)
    .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Valid email address is required when provided.')
    .optional()
    .default(''),
  phone: z.string().trim().max(30).optional().default(''),
  enquiryType: z.string().trim().max(100).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
});

export const roleSchema = z.object({
  name: z.string().trim().min(2, 'Role name is required.').max(80),
  description: z.string().trim().max(300).optional().default(''),
  permissions: z.array(z.string().trim()).min(1, 'Select at least one permission.'),
  isPlatformScope: z.boolean().optional().default(false),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  email: z.string().trim().email('Valid email is required.').max(160),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  roleId: z.string().trim().min(1, 'Role is required.'),
  isActive: z.boolean().optional().default(true),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().max(160).optional(),
  password: z.string().min(8).optional(),
  roleId: z.string().trim().min(1).optional(),
  isActive: z.boolean().optional(),
});

export const settingsSchema = z.object({
  ageCategoryRules: z.object({
    refYear: z.coerce.number().int().min(2000).max(2100),
    subJunior: z.object({ min: z.coerce.number().int().min(3).max(20), max: z.coerce.number().int().min(4).max(25) }),
    junior: z.object({ min: z.coerce.number().int().min(8).max(25), max: z.coerce.number().int().min(10).max(30) }),
    senior: z.object({ min: z.coerce.number().int().min(15).max(30), max: z.coerce.number().int().min(18).max(80) }),
  }),
  sessionInactivityMinutes: z.coerce.number().int().min(5).max(1440),
  auditRetentionDays: z.coerce.number().int().min(30).max(3650),
  defaultTheme: z.enum(['dark', 'light']),
  showEventsCalendarPublic: z.boolean(),
  siteBrandName: z.string().trim().min(1).max(30),
  siteFullName: z.string().trim().min(2).max(150),
});

const photoItemSchema = z.object({
  url: safeUrl().optional().default(''),
  title: z.string().trim().optional().default(''),
  description: z.string().trim().optional().default(''),
  alt: z.string().trim().optional().default(''),
});

export const cmsSchemas = {
  hero: z.object({
    topTagline: z.string().trim().min(1),
    headlineLine1: z.string().trim().min(1),
    headlineLine2: z.string().trim().min(1),
    associationSubtitle: z.string().trim().min(1),
    introDescription: z.string().trim().min(1),
    heroShowcasePhoto: safeUrl().optional().default(''),
    heroPhotoTitle: z.string().trim().optional().default(''),
    heroPhotoDescription: z.string().trim().optional().default(''),
    heroPhotoAlt: z.string().trim().min(1),
    stripLocationLabel: z.string().trim().min(1),
    stripDisciplinesLabel: z.string().trim().min(1),
    stripMottoLabel: z.string().trim().min(1),
    stripCaption: z.string().trim().optional().default(''),
    stripPhotographs: z.array(photoItemSchema).optional().default([]),
    primaryButtonLabel: z.string().trim().min(1),
    primaryButtonLink: z.string().trim().min(1, 'Primary button link is required.').refine(isSafeInternalLink, 'Link must be a valid http(s) URL or a safe internal path starting with /.'),
    championshipsButtonLabel: z.string().trim().optional().default('Championships'),
    registrationButtonLabel: z.string().trim().optional().default('Register / Enquire'),
  }),
  homerules: z.object({
    latestNewsCardsShown: z.coerce.number().int().min(1).max(12),
    faqsShownInAccordion: z.coerce.number().int().min(1).max(20),
    awardsNamedInSummary: z.coerce.number().int().min(1).max(20),
    featuredRecordId: z.string().trim().optional().default(''),
    galleryAndMemberOrder: z.coerce.number().int().min(1).max(100),
  }),
  ticker: z.object({
    stripLabel: z.string().trim().min(1).default('LATEST UPDATES'),
    tag: z.enum(['Championship', 'Registration', 'Training', 'Camp', 'Achievements', 'Selection', 'Association', 'Competition']),
    message: z.string().trim().min(3),
    clickAction: z.enum(['Open event', 'Open article', 'Open page']),
    linkedRecordId: z.string().trim().optional().default(''),
    startDate: z.string().nullable().optional(),
    endDate: z.string().nullable().optional(),
    priority: z.enum(['Normal', 'Important', 'Urgent']).optional().default('Normal'),
    isVisible: z.boolean().optional().default(true),
    displayOrder: z.coerce.number().int().optional().default(1),
  }),
  about: z.object({
    sectionHeading: z.string().trim().min(1),
    leadStatement: z.string().trim().min(1),
    ourHistory: z.string().trim().min(1),
    visionAndMission: z.string().trim().min(1),
    objective01: z.string().trim().min(1),
    objective02: z.string().trim().min(1),
    objective03: z.string().trim().min(1),
    showcasePhotographs: z.array(photoItemSchema).optional().default([]),
  }),
  members: z.object({
    fullName: z.string().trim().min(2),
    designation: z.enum(['President', 'Vice President', 'General Secretary', 'Joint Secretary', 'Treasurer', 'Executive Committee']),
    ageStatusNote: z.string().trim().optional().default('To be updated'),
    roleBiography: z.string().trim().min(3),
    contactInfo: z.string().trim().min(3),
    profilePhoto: safeUrl().optional().default(''),
    profilePhotoAlt: z.string().trim().optional().default(''),
    displayOrder: z.coerce.number().int().optional().default(1),
    isVisible: z.boolean().optional().default(true),
  }),
  coaches: z.object({
    coachName: z.string().trim().min(2),
    designation: z.string().trim().min(2),
    coachingExperience: z.string().trim().min(2),
    assignedTrainingCentre: z.string().trim().min(2),
    coachingBio: z.string().trim().min(3),
    coachPhoto: safeUrl().optional().default(''),
    coachPhotoAlt: z.string().trim().optional().default(''),
    certificationDetails: z.string().trim().optional().default(''),
    displayOrder: z.coerce.number().int().optional().default(1),
    isVisible: z.boolean().optional().default(true),
  }),
  athletes: z.object({
    fullName: z.string().trim().min(2),
    dateOfBirth: z
      .string()
      .trim()
      .regex(/^$|^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be YYYY-MM-DD or blank.')
      .optional()
      .default(''),
    affiliatedDojoId: z.string().nullable().optional(),
    centreName: z.string().trim().min(2),
    primaryDiscipline: z.string().trim().min(2),
    athletePhoto: safeUrl().optional().default(''),
    athletePhotoAlt: z.string().trim().optional().default(''),
    publishConsent: z.boolean().default(false),
    medicalNotes: z.string().trim().optional().default(''),
    identityDocumentNote: z.string().trim().optional().default(''),
    guardianContact: z.string().trim().optional().default(''),
    isVisible: z.boolean().optional().default(true),
  }),
  dojos: z.object({
    centreTag: z.string().trim().min(2),
    name: z.string().trim().min(2),
    fullAddress: z.string().trim().min(2),
    areaTown: z.string().trim().min(2),
    headCoachName: z.string().trim().min(2),
    contactPhone: z.string().trim().min(4),
    trainingHours: z.string().trim().optional().default(''),
    centrePhoto: safeUrl().optional().default(''),
    centrePhotoAlt: z.string().trim().optional().default(''),
    mapLocation: z.string().trim().optional().default(''),
    contactEmail: z.string().trim().optional().default(''),
    overview: z.string().trim().optional().default(''),
    facilityPhotos: z.array(safeUrl()).optional().default([]),
    contactButtonLabel: z.string().trim().optional().default('Contact centre'),
    disciplinesOffered: z.enum(['Taolu', 'Sanda', 'Both']).optional().default('Both'),
    facilities: z.string().trim().optional().default(''),
    publicationStatus: z.enum(['Draft', 'Published', 'Hidden']).optional().default('Published'),
    isVisible: z.boolean().optional().default(true),
  }),
  sessions: z.object({
    title: z.string().trim().min(2),
    sessionDate: z.string().min(4),
    timeWindow: z.string().trim().min(2),
    dojoId: z.string().nullable().optional(),
    academyName: z.string().trim().min(2),
    location: z.string().trim().min(2),
    assignedCoach: z.string().trim().min(2),
    category: z.string().trim().min(2),
    participatingTrainees: z.coerce.number().int().min(0),
    status: z.enum(['Upcoming', 'Completed']),
    description: z.string().trim().min(3),
    sessionPhoto: safeUrl().optional().default(''),
    sessionPhotoAlt: z.string().trim().optional().default(''),
    isVisible: z.boolean().optional().default(true),
  }),
  traininghub: z.object({
    panelHeading: z.string().trim().min(2),
    weeklySchedule: z.string().trim().min(2),
    monthlyScheduleAndCoaches: z.string().trim().optional().default(''),
  }),
  achievements: z.object({
    athleteId: z.string().trim().min(1, 'Linked athlete is required.'),
    primaryMedalTier: z.enum(['Gold', 'Silver', 'Bronze']),
    activeAchievementYears: z.string().trim().min(2),
    achievementStory: z.string().trim().min(3),
    awardsReceived: z.array(z.string()).optional().default([]),
    additionalPhotos: z.array(safeUrl()).optional().default([]),
    certificateProofImage: safeUrl().optional().default(''),
    relatedMediaLink: safeUrl().optional().default(''),
    isVisible: z.boolean().optional().default(true),
  }),
  medals: z.object({
    athleteId: z.string().trim().min(1),
    championshipId: z.string().trim().min(1),
    year: z.coerce.number().int().min(1990).max(2100),
    event: z.string().trim().min(2),
    achievementDate: z.string().nullable().optional(),
    medal: z.enum(['Gold', 'Silver', 'Bronze']),
    isVisible: z.boolean().optional().default(true),
  }),
  championships: z.object({
    name: z.string().trim().min(2),
    associationRole: z.enum(['Conducted', 'Participated']),
    championshipDates: z.string().trim().min(2),
    venue: z.string().trim().min(2),
    cityState: z.string().trim().min(2),
    overviewDescription: z.string().trim().min(3),
    eventHighlights: z.string().trim().min(2),
    championshipPhoto: safeUrl().optional().default(''),
    championshipPhotoAlt: z.string().trim().optional().default(''),
    isVisible: z.boolean().optional().default(true),
  }),
  awards: z.object({
    awardTitle: z.string().trim().min(2),
    recipientName: z.string().trim().min(2),
    categoryRole: z.string().trim().min(2),
    yearReceived: z.coerce.number().int().min(1990).max(2100),
    associatedEvent: z.string().trim().min(2),
    awardDescription: z.string().trim().min(3),
    awardPhoto: safeUrl().optional().default(''),
    awardPhotoAlt: z.string().trim().optional().default(''),
    isVisible: z.boolean().optional().default(true),
  }),
  medalstats: z.object({
    statisticsHeading: z.string().trim().min(2),
    introductoryText: z.string().trim().optional().default(''),
    medalFilterLabels: z.string().trim().min(2),
    searchPlaceholder: z.string().trim().optional().default('Search athlete name...'),
    showChampionshipAndYearFilters: z.boolean().default(true),
    showMedalTotalsAndBreakdowns: z.boolean().default(true),
  }),
  certificates: z.object({
    certificateCode: z.string().trim().optional().default(''),
    title: z.string().trim().min(2),
    athleteName: z.string().trim().min(2),
    issuingOrganisation: z.string().trim().min(2),
    eventAchievement: z.string().trim().min(2),
    issueDate: z.string().min(4),
    borderStyle: z.enum(['Gold', 'Silver', 'Bronze', 'Champagne', 'Copper', 'Burnished copper']),
    certificateScanFile: safeUrl().optional().default(''),
    isDemo: z.boolean().optional().default(true),
    isVisible: z.boolean().optional().default(true),
  }),
  affiliations: z.object({
    organisationName: z.string().trim().min(2),
    affiliationType: z.string().trim().min(2),
    referenceNumber: z.string().trim().min(2),
    affiliationDate: z.string().min(4),
    validityPeriod: z.string().trim().min(2),
    description: z.string().trim().min(3),
    supportingDocument: safeUrl().optional().default(''),
    isDemo: z.boolean().optional().default(true),
    isVisible: z.boolean().optional().default(true),
  }),
  sportsbodies: z.object({
    bodyName: z.string().trim().min(2),
    verificationBadge: z.enum(['Verified Governing Body', 'Verified National Federation', 'Verified National Framework', 'Demo Record']),
    governanceRole: z.string().trim().min(3),
    governanceNote: z.string().trim().min(3),
    officialWebsiteUrl: safeUrl().optional().default(''),
    isVisible: z.boolean().optional().default(true),
  }),
  partners: z.object({
    partnersAndSupportersList: z.string().trim().min(3),
  }),
  sponsors: z.object({
    name: z.string().trim().min(2),
    category: z.enum(['Title', 'Gold', 'Supporting Sponsor', 'Training', 'Community Partner', 'Sports Body']),
    icon: z.string().trim().optional().default('award'),
    description: z.string().trim().min(3),
    logo: safeUrl().optional().default(''),
    websiteLink: safeUrl().optional().default(''),
    showOnSite: z.boolean().default(false),
  }),
  news: z.object({
    category: z.enum(['Training', 'Association', 'Achievements', 'Championships']),
    displayMonthYear: z.string().trim().min(3),
    title: z.string().trim().min(3),
    shortSummary: z.string().trim().min(5),
    fullArticleBody: z.string().trim().optional().default(''),
    coverPhoto: safeUrl().optional().default(''),
    relatedMediaLink: safeUrl().optional().default(''),
    coverPhotoAlt: z.string().trim().optional().default(''),
    publicationDate: z.string().min(4),
    additionalPhotos: z.array(safeUrl()).optional().default([]),
    authorSourceLabel: z.string().trim().optional().default('JDWA Editorial Team'),
    publicationStatus: z.enum(['Draft', 'Published', 'Archived']).optional().default('Published'),
    isVisible: z.boolean().optional().default(true),
  }),
  photos: z.object({
    albumCategory: z.enum(['Championships', 'Training', 'Awards']),
    title: z.string().trim().min(2),
    shortSubtitle: z.string().trim().min(2),
    lightboxDescription: z.string().trim().min(3),
    photograph: safeUrl().optional().default(''),
    altText: z.string().trim().min(2),
    displayOrder: z.coerce.number().int().optional().default(1),
    isVisible: z.boolean().optional().default(true),
  }),
  videos: z.object({
    title: z.string().trim().min(2),
    duration: z.string().trim().min(2),
    shortSubtitle: z.string().trim().min(2),
    description: z.string().trim().min(3),
    thumbnail: safeUrl().optional().default(''),
    videoUrl: safeUrl().optional().default(''),
    isVisible: z.boolean().optional().default(true),
  }),
  albums: z.object({
    section: z.enum(['Achievements', 'Recognition', 'FAQs']),
    photograph: safeUrl().optional().default(''),
    title: z.string().trim().min(2),
    description: z.string().trim().optional().default(''),
    altText: z.string().trim().min(2),
    displayOrder: z.coerce.number().int().optional().default(1),
    isVisible: z.boolean().optional().default(true),
  }),
  contact: z.object({
    sectionHeading: z.string().trim().min(2),
    introPrompt: z.string().trim().min(3),
    officeDetails: z.string().trim().min(3),
    socialProfiles: z.string().trim().min(2),
    locationCardDetails: z.string().trim().min(3),
    officeHours: z.string().trim().optional().default(''),
  }),
  map: z.object({
    mapSectionHeading: z.string().trim().optional().default('Find us here.'),
    mapLocation: z.string().trim().min(3),
    mapButtonLabel: z.string().trim().optional().default('Open map'),
    showMap: z.boolean().default(true),
  }),
  enquiryform: z.object({
    formHeading: z.string().trim().min(2),
    fullNameEnabled: z.boolean(),
    emailEnabled: z.boolean(),
    phoneEnabled: z.boolean(),
    enquiryTypeOptions: z.array(z.string().trim().min(1)).min(1),
    messageEnabled: z.boolean(),
    consentNote: z.string().trim().min(3),
    submitButtonLabel: z.string().trim().min(2),
    successMessage: z.string().trim().min(2),
    recipientEmail: z.string().trim().email(),
  }),
  faqs: z.object({
    category: z.enum(['Introduction & History', 'Styles & Techniques', 'Training, Safety & Equipment', 'Competitions & Rules', 'Achievements']),
    question: z.string().trim().min(4),
    answer: z.string().trim().min(5),
    displayOrder: z.coerce.number().int().optional().default(1),
    publicationStatus: z.enum(['Draft', 'Published', 'Hidden']).optional().default('Published'),
    featuredQuestion: z.boolean().optional().default(false),
    isVisible: z.boolean().optional().default(true),
  }),
  quiz: z.object({
    difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
    question: z.string().trim().min(5),
    optionA: z.string().trim().min(1),
    optionB: z.string().trim().min(1),
    optionC: z.string().trim().min(1),
    optionD: z.string().trim().min(1),
    correctAnswer: z.enum(['A', 'B', 'C', 'D']),
    explanation: z.string().trim().min(5),
    isVisible: z.boolean().optional().default(true),
  }),
};
