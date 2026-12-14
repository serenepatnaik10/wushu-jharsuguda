import { z } from 'zod';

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
