import mongoose from 'mongoose';
import { assocRef } from './assocRef.js';

export const NewsArticle = mongoose.model(
  'NewsArticle',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      category: { type: String, enum: ['Training', 'Association', 'Achievements', 'Championships'], required: true, index: true },
      displayMonthYear: { type: String, required: true },
      title: { type: String, required: true, trim: true },
      shortSummary: { type: String, required: true },
      fullArticleBody: { type: String, default: '' },
      coverPhoto: { type: String, default: '' },
      coverPhotoAlt: { type: String, default: '' },
      publicationDate: { type: Date, required: true, index: true },
      additionalPhotos: [{ type: String }],
      authorSourceLabel: { type: String, default: 'JDWA Editorial Team' },
      publicationStatus: { type: String, enum: ['Draft', 'Published', 'Archived'], default: 'Published', index: true },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const GalleryPhoto = mongoose.model(
  'GalleryPhoto',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      albumCategory: { type: String, enum: ['Championships', 'Training', 'Awards'], required: true, index: true },
      title: { type: String, required: true, trim: true },
      shortSubtitle: { type: String, required: true },
      lightboxDescription: { type: String, required: true },
      photograph: { type: String, default: '' },
      altText: { type: String, required: true },
      displayOrder: { type: Number, default: 1, index: true },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const GalleryVideo = mongoose.model(
  'GalleryVideo',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      title: { type: String, required: true, trim: true },
      duration: { type: String, required: true },
      shortSubtitle: { type: String, required: true },
      description: { type: String, required: true },
      thumbnail: { type: String, default: '' },
      videoUrl: { type: String, default: '' },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const PhotoAlbum = mongoose.model(
  'PhotoAlbum',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      section: { type: String, enum: ['Achievements', 'Recognition', 'FAQs'], required: true, index: true },
      photograph: { type: String, default: '' },
      title: { type: String, required: true, trim: true },
      description: { type: String, default: '' },
      altText: { type: String, required: true },
      displayOrder: { type: Number, default: 1, index: true },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);
