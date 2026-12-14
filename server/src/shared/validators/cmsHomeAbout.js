import { z } from 'zod';
import { safeUrl } from './urlSafety.js';
import { isSafeInternalLink } from './urlSafety.js';
import { photoItemSchema } from './cmsPhotoSchema.js';

export const CMS_HOME_ABOUT_SCHEMAS = {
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
};
