import mongoose from 'mongoose';
import { assocRef } from './assocRef.js';

export const TickerItem = mongoose.model(
  'TickerItem',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      stripLabel: { type: String, default: 'LATEST UPDATES' },
      tag: {
        type: String,
        enum: ['Championship', 'Registration', 'Training', 'Camp', 'Achievements', 'Selection', 'Association', 'Competition'],
        required: true,
      },
      message: { type: String, required: true, trim: true },
      clickAction: { type: String, enum: ['Open event', 'Open article', 'Open page'], default: 'Open article' },
      linkedRecordId: { type: String, default: '' },
      startDate: { type: Date, default: null },
      endDate: { type: Date, default: null },
      priority: { type: String, enum: ['Normal', 'Important', 'Urgent'], default: 'Normal' },
      isVisible: { type: Boolean, default: true, index: true },
      displayOrder: { type: Number, default: 1 },
    },
    { timestamps: true },
  ),
);

export const Member = mongoose.model(
  'Member',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      fullName: { type: String, required: true, trim: true },
      designation: {
        type: String,
        enum: ['President', 'Vice President', 'General Secretary', 'Joint Secretary', 'Treasurer', 'Executive Committee'],
        required: true,
      },
      ageStatusNote: { type: String, default: 'To be updated' },
      roleBiography: { type: String, required: true },
      contactInfo: { type: String, required: true },
      profilePhoto: { type: String, default: '' },
      profilePhotoAlt: { type: String, default: '' },
      displayOrder: { type: Number, default: 1, index: true },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const Coach = mongoose.model(
  'Coach',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      coachName: { type: String, required: true, trim: true },
      designation: { type: String, required: true, trim: true },
      coachingExperience: { type: String, required: true, trim: true },
      assignedTrainingCentre: { type: String, required: true, trim: true },
      coachingBio: { type: String, required: true },
      coachPhoto: { type: String, default: '' },
      coachPhotoAlt: { type: String, default: '' },
      certificationDetails: { type: String, default: '' },
      displayOrder: { type: Number, default: 1 },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const Athlete = mongoose.model(
  'Athlete',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      fullName: { type: String, required: true, trim: true, index: true },
      dateOfBirth: { type: String, default: '' }, // Private: YYYY-MM-DD, never returned publicly
      affiliatedDojoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dojo', default: null },
      centreName: { type: String, required: true, trim: true },
      primaryDiscipline: { type: String, required: true, trim: true },
      athletePhoto: { type: String, default: '' },
      athletePhotoAlt: { type: String, default: '' },
      publishConsent: { type: Boolean, default: false },
      medicalNotes: { type: String, default: '' }, // Private
      identityDocumentNote: { type: String, default: '' }, // Private
      guardianContact: { type: String, default: '' }, // Private
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);
