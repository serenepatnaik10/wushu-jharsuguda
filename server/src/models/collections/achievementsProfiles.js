import mongoose from 'mongoose';
import { assocRef } from './assocRef.js';

export const AchievementProfile = mongoose.model(
  'AchievementProfile',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      athleteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Athlete', required: true, index: true },
      primaryMedalTier: { type: String, enum: ['Gold', 'Silver', 'Bronze'], required: true, index: true },
      activeAchievementYears: { type: String, required: true },
      achievementStory: { type: String, required: true },
      awardsReceived: [{ type: String }],
      additionalPhotos: [{ type: String }],
      certificateProofImage: { type: String, default: '' },
      relatedMediaLink: { type: String, default: '' },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const Championship = mongoose.model(
  'Championship',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      name: { type: String, required: true, trim: true, index: true },
      associationRole: { type: String, enum: ['Conducted', 'Participated'], required: true, index: true },
      championshipDates: { type: String, required: true },
      venue: { type: String, required: true },
      cityState: { type: String, required: true },
      overviewDescription: { type: String, required: true },
      eventHighlights: { type: String, required: true },
      championshipPhoto: { type: String, default: '' },
      championshipPhotoAlt: { type: String, default: '' },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const MedalRecord = mongoose.model(
  'MedalRecord',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      athleteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Athlete', required: true, index: true },
      championshipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Championship', required: true, index: true },
      year: { type: Number, required: true, index: true },
      event: { type: String, required: true, trim: true },
      achievementDate: { type: Date, default: null },
      medal: { type: String, enum: ['Gold', 'Silver', 'Bronze'], required: true, index: true },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const Award = mongoose.model(
  'Award',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      awardTitle: { type: String, required: true, trim: true },
      recipientName: { type: String, required: true, trim: true },
      categoryRole: { type: String, required: true, trim: true },
      yearReceived: { type: Number, required: true, index: true },
      associatedEvent: { type: String, required: true },
      awardDescription: { type: String, required: true },
      awardPhoto: { type: String, default: '' },
      awardPhotoAlt: { type: String, default: '' },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);
