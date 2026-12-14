import mongoose from 'mongoose';
import { assocRef } from './assocRef.js';

export const EnquirySubmission = mongoose.model(
  'EnquirySubmission',
  new mongoose.Schema(
    {
      associationId: assocRef,
      // Required-ness is governed by EnquiryFormConfig toggles (enforced in the public handler).
      fullName: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true, lowercase: true },
      phone: { type: String, default: '', trim: true },
      enquiryType: { type: String, required: true, trim: true },
      message: { type: String, default: '', trim: true },
    },
    { timestamps: true },
  ),
);

export const Faq = mongoose.model(
  'Faq',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      category: {
        type: String,
        enum: ['Introduction & History', 'Styles & Techniques', 'Training, Safety & Equipment', 'Competitions & Rules', 'Achievements'],
        required: true,
        index: true,
      },
      question: { type: String, required: true, trim: true },
      answer: { type: String, required: true },
      displayOrder: { type: Number, default: 1, index: true },
      publicationStatus: { type: String, enum: ['Draft', 'Published', 'Hidden'], default: 'Published', index: true },
      featuredQuestion: { type: Boolean, default: false },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const QuizQuestion = mongoose.model(
  'QuizQuestion',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true, index: true },
      question: { type: String, required: true, trim: true },
      optionA: { type: String, required: true },
      optionB: { type: String, required: true },
      optionC: { type: String, required: true },
      optionD: { type: String, required: true },
      correctAnswer: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
      explanation: { type: String, required: true },
      isVisible: { type: Boolean, default: true, index: true },
    },
    { timestamps: true },
  ),
);

export const FixedEvent = mongoose.model(
  'FixedEvent',
  new mongoose.Schema(
    {
      associationId: assocRef,
      isDemo: { type: Boolean, default: false, index: true },
      eventKey: { type: String, required: true, trim: true },
      date: { type: String, default: '' },
      displayDate: { type: String, default: '' },
      time: { type: String, default: '' },
      title: { type: String, required: true, trim: true },
      venue: { type: String, default: '', trim: true },
      coach: { type: String, default: '', trim: true },
      category: { type: String, default: '', trim: true },
      status: { type: String, default: 'upcoming', trim: true },
      important: { type: Boolean, default: false },
      desc: { type: String, default: '' },
      details: [{ type: String, trim: true }],
      isVisible: { type: Boolean, default: true, index: true },
      displayOrder: { type: Number, default: 1 },
    },
    { timestamps: true },
  ),
);

FixedEvent.schema.index({ associationId: 1, eventKey: 1 }, { unique: true });
