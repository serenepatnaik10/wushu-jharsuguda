import { z } from 'zod';
import { safeUrl } from './urlSafety.js';

export const photoItemSchema = z.object({
  url: safeUrl().optional().default(''),
  title: z.string().trim().optional().default(''),
  description: z.string().trim().optional().default(''),
  alt: z.string().trim().optional().default(''),
});
