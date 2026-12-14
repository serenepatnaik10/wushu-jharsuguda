import mongoose from 'mongoose';

const photoItemSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    alt: { type: String, default: '' },
  },
  { _id: false },
);

const assocField = {
  associationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Association', required: true, unique: true },
};

export const HeroConfig = mongoose.model(
  'HeroConfig',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      topTagline: { type: String, default: 'DISCIPLINE. COURAGE. COMMUNITY.' },
      headlineLine1: { type: String, default: 'ROOTED IN DISCIPLINE.' },
      headlineLine2: { type: String, default: 'BUILT FOR GREATNESS.' },
      associationSubtitle: { type: String, default: 'Jharsuguda District Wushu Association' },
      introDescription: { type: String, default: '' },
      heroShowcasePhoto: { type: String, default: '' },
      heroPhotoTitle: { type: String, default: 'Wushu Athlete — High Side Kick' },
      heroPhotoDescription: { type: String, default: '' },
      heroPhotoAlt: { type: String, default: 'Wushu athlete in red silk uniform performing a high side kick' },
      stripLocationLabel: { type: String, default: 'JHARSUGUDA, ODISHA' },
      stripDisciplinesLabel: { type: String, default: 'SANDA + TAOLU' },
      stripMottoLabel: { type: String, default: 'STRENGTH THROUGH PRACTICE' },
      stripCaption: { type: String, default: '' },
      stripPhotographs: [photoItemSchema],
      primaryButtonLabel: { type: String, default: 'Explore dojos' },
      primaryButtonLink: { type: String, default: '/dojos' },
      championshipsButtonLabel: { type: String, default: 'Championships' },
      registrationButtonLabel: { type: String, default: 'Register / Enquire' },
    },
    { timestamps: true },
  ),
);

export const HomePreviewRules = mongoose.model(
  'HomePreviewRules',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      latestNewsCardsShown: { type: Number, default: 3, min: 1, max: 12 },
      faqsShownInAccordion: { type: Number, default: 4, min: 1, max: 20 },
      awardsNamedInSummary: { type: Number, default: 3, min: 1, max: 20 },
      featuredRecordId: { type: String, default: '' },
      galleryAndMemberOrder: { type: Number, default: 1 },
      latestNewsEyebrow: { type: String, default: '02 / FROM THE COMMUNITY' },
      latestNewsHeading: { type: String, default: 'The latest from the mat.' },
      latestNewsLinkLabel: { type: String, default: 'All News & Calendar' },
      dojosEyebrow: { type: String, default: '04 / TRAINING CENTRES' },
      dojosHeading: { type: String, default: 'Affiliated Dojos' },
      faqsEyebrow: { type: String, default: '05 / QUICK ANSWERS' },
      faqsHeading: { type: String, default: 'Curious About Wushu?' },
      quizLinkLabel: { type: String, default: 'Take the Wushu Quiz' },
    },
    { timestamps: true },
  ),
);

export const AboutConfig = mongoose.model(
  'AboutConfig',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      sectionHeading: { type: String, default: 'More than a sport. A way forward.' },
      leadStatement: { type: String, default: '' },
      ourHistory: { type: String, default: '' },
      visionAndMission: { type: String, default: '' },
      objective01: { type: String, default: 'Make Wushu accessible' },
      objective02: { type: String, default: 'Support athletes and coaches' },
      objective03: { type: String, default: 'Build a culture of sportsmanship' },
      athleteCategoryLabels: { type: [String], default: ['Sub-Junior', 'Junior', 'Senior', 'Needs Updating'] },
      showcasePhotographs: [photoItemSchema],
    },
    { timestamps: true },
  ),
);

export const TrainingHubConfig = mongoose.model(
  'TrainingHubConfig',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      panelHeading: { type: String, default: 'Training Centres, Schedules & Sessions' },
      weeklySchedule: { type: String, default: '' },
      monthlyScheduleAndCoaches: { type: String, default: '' },
    },
    { timestamps: true },
  ),
);

export const MedalStatsConfig = mongoose.model(
  'MedalStatsConfig',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      statisticsHeading: { type: String, default: 'Championships & Medal Statistics' },
      introductoryText: { type: String, default: 'Calculated from championship and athlete records.' },
      medalFilterLabels: { type: String, default: 'All Winners; Gold, Silver, Bronze Medal Winners' },
      searchPlaceholder: { type: String, default: 'Search athlete name...' },
      showChampionshipAndYearFilters: { type: Boolean, default: true },
      showMedalTotalsAndBreakdowns: { type: Boolean, default: true },
    },
    { timestamps: true },
  ),
);

export const PartnersSummary = mongoose.model(
  'PartnersSummary',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      partnersAndSupportersList: { type: String, default: '' },
    },
    { timestamps: true },
  ),
);

export const ContactInfo = mongoose.model(
  'ContactInfo',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      sectionHeading: { type: String, default: 'Step onto the mat.' },
      introPrompt: { type: String, default: 'Have a question about training, events or the association? Send us a message.' },
      officeDetails: { type: String, default: '' },
      socialProfiles: { type: String, default: '' },
      locationCardDetails: { type: String, default: '' },
      officeHours: { type: String, default: 'Mon – Sat • 10:00 AM – 06:00 PM' },
    },
    { timestamps: true },
  ),
);

export const MapConfig = mongoose.model(
  'MapConfig',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      mapSectionHeading: { type: String, default: 'Find us here.' },
      mapLocation: { type: String, default: '83.98,21.84,84.04,21.88' },
      mapButtonLabel: { type: String, default: 'Open map' },
      showMap: { type: Boolean, default: true },
    },
    { timestamps: true },
  ),
);

export const EnquiryFormConfig = mongoose.model(
  'EnquiryFormConfig',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      formHeading: { type: String, default: 'Send an enquiry' },
      fullNameEnabled: { type: Boolean, default: true },
      emailEnabled: { type: Boolean, default: true },
      phoneEnabled: { type: Boolean, default: true },
      enquiryTypeOptions: {
        type: [String],
        default: ['Training & Dojo Admission', 'Events & Championships', 'General Association Enquiry'],
      },
      messageEnabled: { type: Boolean, default: true },
      consentNote: { type: String, default: 'By sending, you agree to be contacted about your enquiry.' },
      submitButtonLabel: { type: String, default: 'Send message' },
      successMessage: { type: String, default: 'Thank you — your enquiry has been recorded.' },
      recipientEmail: { type: String, default: '' },
    },
    { timestamps: true },
  ),
);

export const SeoConfig = mongoose.model(
  'SeoConfig',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      homeTitle: { type: String, default: '' },
      homeDescription: { type: String, default: '' },
      aboutTitle: { type: String, default: '' },
      aboutDescription: { type: String, default: '' },
      dojosTitle: { type: String, default: '' },
      dojosDescription: { type: String, default: '' },
      achievementsTitle: { type: String, default: '' },
      achievementsDescription: { type: String, default: '' },
      newsTitle: { type: String, default: '' },
      newsDescription: { type: String, default: '' },
      galleryTitle: { type: String, default: '' },
      galleryDescription: { type: String, default: '' },
      faqsTitle: { type: String, default: '' },
      faqsDescription: { type: String, default: '' },
      contactTitle: { type: String, default: '' },
      contactDescription: { type: String, default: '' },
      communityTitle: { type: String, default: '' },
      communityDescription: { type: String, default: '' },
    },
    { timestamps: true },
  ),
);

export const FaqConfig = mongoose.model(
  'FaqConfig',
  new mongoose.Schema(
    {
      ...assocField,
      isDemo: { type: Boolean, default: false },
      categories: {
        type: [String],
        default: ['Introduction & History', 'Styles & Techniques', 'Training, Safety & Equipment', 'Competitions & Rules', 'Achievements'],
      },
    },
    { timestamps: true },
  ),
);
