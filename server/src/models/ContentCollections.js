import mongoose from 'mongoose';

const assocRef = {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Association',
  required: true,
  index: true,
};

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
