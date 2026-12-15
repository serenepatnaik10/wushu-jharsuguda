import mongoose from 'mongoose';
import { assocRef } from './assocRef.js';

export const Certificate = mongoose.model(
  'Certificate',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      certificateCode: { type: String, default: '' },
      title: { type: String, required: true, trim: true },
      athleteName: { type: String, required: true, trim: true },
      issuingOrganisation: { type: String, required: true },
      eventAchievement: { type: String, required: true },
      issueDate: { type: Date, required: true },
      borderStyle: {
        type: String,
        enum: ['Gold', 'Silver', 'Bronze', 'Champagne', 'Copper', 'Burnished copper'],
        default: 'Gold',
      },
      certificateScanFile: { type: String, default: '' },
      isDemo: { type: Boolean, default: true },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const Affiliation = mongoose.model(
  'Affiliation',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      organisationName: { type: String, required: true, trim: true },
      affiliationType: { type: String, required: true },
      referenceNumber: { type: String, required: true },
      affiliationDate: { type: Date, required: true },
      validityPeriod: { type: String, required: true },
      description: { type: String, required: true },
      supportingDocument: { type: String, default: '' },
      isDemo: { type: Boolean, default: true },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const SportsBody = mongoose.model(
  'SportsBody',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      bodyName: { type: String, required: true, trim: true },
      verificationBadge: {
        type: String,
        enum: ['Verified Governing Body', 'Verified National Federation', 'Verified National Framework', 'Demo Record'],
        required: true,
      },
      governanceRole: { type: String, required: true },
      governanceNote: { type: String, required: true },
      officialWebsiteUrl: { type: String, default: '' },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const SponsorPartner = mongoose.model(
  'SponsorPartner',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      name: { type: String, required: true, trim: true },
      category: {
        type: String,
        enum: ['Title', 'Gold', 'Supporting Sponsor', 'Training', 'Community Partner', 'Sports Body'],
        required: true,
      },
      icon: { type: String, default: 'award' },
      description: { type: String, required: true },
      logo: { type: String, default: '' },
      websiteLink: { type: String, default: '' },
      showOnSite: { type: Boolean, default: false, index: true },
    },
    { timestamps: true },
  ),
);
