import mongoose from 'mongoose';

const platformSettingsSchema = new mongoose.Schema(
  {
    associationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Association', required: true, unique: true },
    ageCategoryRules: {
      refYear: { type: Number, default: 2026 },
      subJunior: { min: { type: Number, default: 6 }, max: { type: Number, default: 11 } },
      junior: { min: { type: Number, default: 12 }, max: { type: Number, default: 17 } },
      senior: { min: { type: Number, default: 18 }, max: { type: Number, default: 40 } },
    },
    sessionInactivityMinutes: { type: Number, default: 60 },
    auditRetentionDays: { type: Number, default: 365 },
    defaultTheme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    showEventsCalendarPublic: { type: Boolean, default: true },
    siteBrandName: { type: String, default: 'JDWA' },
    siteFullName: { type: String, default: 'Jharsuguda District Wushu Association' },
  },
  { timestamps: true },
);

export default mongoose.model('PlatformSettings', platformSettingsSchema);
