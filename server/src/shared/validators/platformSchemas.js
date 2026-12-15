import { z } from 'zod';
import { MIN_PASSWORD_LENGTH } from './authSchemas.js';

export const roleSchema = z.object({
  name: z.string().trim().min(2, 'Role name is required.').max(80),
  description: z.string().trim().max(300).optional().default(''),
  permissions: z.array(z.string().trim()).min(1, 'Select at least one permission.'),
  isPlatformScope: z.boolean().optional().default(false),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  email: z.string().trim().email('Valid email is required.').max(160),
  password: z.string().min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`),
  roleId: z.string().trim().min(1, 'Role is required.'),
  isActive: z.boolean().optional().default(true),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().max(160).optional(),
  password: z.string().min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`).optional(),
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
