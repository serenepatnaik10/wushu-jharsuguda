import { z } from 'zod';

const seoText = z.string().trim().optional().default('');

export const CMS_SEO_FAQ_SCHEMAS = {
  seo: z.object({
    homeTitle: seoText,
    homeDescription: seoText,
    aboutTitle: seoText,
    aboutDescription: seoText,
    dojosTitle: seoText,
    dojosDescription: seoText,
    achievementsTitle: seoText,
    achievementsDescription: seoText,
    newsTitle: seoText,
    newsDescription: seoText,
    galleryTitle: seoText,
    galleryDescription: seoText,
    faqsTitle: seoText,
    faqsDescription: seoText,
    contactTitle: seoText,
    contactDescription: seoText,
    communityTitle: seoText,
    communityDescription: seoText,
  }),
  faqconfig: z.object({
    categories: z.array(z.string().trim().min(1)).optional().default([]),
  }),
};
