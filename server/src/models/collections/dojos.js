import mongoose from 'mongoose';
import { assocRef } from './assocRef.js';

export const Dojo = mongoose.model(
  'Dojo',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      centreTag: { type: String, required: true, trim: true },
      name: { type: String, required: true, trim: true, index: true },
      fullAddress: { type: String, required: true, trim: true },
      areaTown: { type: String, required: true, trim: true, index: true },
      headCoachName: { type: String, required: true, trim: true },
      contactPhone: { type: String, required: true, trim: true },
      trainingHours: { type: String, default: '' },
      centrePhoto: { type: String, default: '' },
      centrePhotoAlt: { type: String, default: '' },
      mapLocation: { type: String, default: '' },
      contactEmail: { type: String, default: '' },
      overview: { type: String, default: '' },
      facilityPhotos: [{ type: String }],
      contactButtonLabel: { type: String, default: 'Contact centre' },
      disciplinesOffered: { type: String, enum: ['Taolu', 'Sanda', 'Both'], default: 'Both' },
      facilities: { type: String, default: '' },
      publicationStatus: { type: String, enum: ['Draft', 'Published', 'Hidden'], default: 'Published', index: true },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const TrainingSession = mongoose.model(
  'TrainingSession',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      title: { type: String, required: true, trim: true },
      sessionDate: { type: Date, required: true, index: true },
      timeWindow: { type: String, required: true, trim: true },
      dojoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dojo', default: null },
      academyName: { type: String, required: true, trim: true },
      location: { type: String, required: true, trim: true },
      assignedCoach: { type: String, required: true, trim: true },
      category: { type: String, required: true, trim: true },
      participatingTrainees: { type: Number, default: 0, min: 0 },
      status: { type: String, enum: ['Upcoming', 'Completed'], default: 'Upcoming', index: true },
      description: { type: String, required: true },
      sessionPhoto: { type: String, default: '' },
      sessionPhotoAlt: { type: String, default: '' },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);
