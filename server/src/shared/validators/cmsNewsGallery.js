import { z } from 'zod';
import { safeUrl } from './urlSafety.js';

export const CMS_NEWS_GALLERY_SCHEMAS = {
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
};
