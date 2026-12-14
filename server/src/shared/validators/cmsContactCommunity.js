import { z } from 'zod';
import { safeUrl } from './urlSafety.js';

export const CMS_CONTACT_COMMUNITY_SCHEMAS = {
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
