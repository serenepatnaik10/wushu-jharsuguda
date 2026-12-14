import { z } from 'zod';
import { safeUrl } from './urlSafety.js';

export const CMS_RECOGNITION_SCHEMAS = {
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
};
