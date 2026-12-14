import bcrypt from 'bcryptjs';
import { DEFAULT_ROLES } from '../config/permissions.js';
import Association from '../models/Association.js';
import {
  AchievementProfile,
  Affiliation,
  Athlete,
  Award,
  Certificate,
  Championship,
  Coach,
  Dojo,
  Faq,
  FixedEvent,
  GalleryPhoto,
  GalleryVideo,
  MedalRecord,
  Member,
  NewsArticle,
  PhotoAlbum,
  QuizQuestion,
  SponsorPartner,
  SportsBody,
  TickerItem,
  TrainingSession
} from '../models/ContentCollections.js';
import {
  AboutConfig,
  ContactInfo,
  EnquiryFormConfig,
  HeroConfig,
  HomePreviewRules,
  MapConfig,
  MedalStatsConfig,
  PartnersSummary,
  TrainingHubConfig
} from '../models/ContentSingletons.js';
import PlatformSettings from '../models/PlatformSettings.js';
import Role from '../models/Role.js';
import User from '../models/User.js';

export const MIN_DEMO_SEED_PASSWORD_LENGTH = 12;

/**
 * Demo seeding creates shared-password starter accounts, so it is only
 * allowed outside production and only with an explicit strong password
 * from the environment. There is deliberately no hardcoded fallback.
 */
export function validateDemoSeedEnvironment(environment = process.env) {
  if (environment.NODE_ENV === 'production') {
    throw new Error(
      'Demo seeding is refused when NODE_ENV=production. Create the real initial Platform Admin with: npm run create-admin'
    );
  }
  const password = environment.SEED_DEMO_PASSWORD || '';
  if (password.length < MIN_DEMO_SEED_PASSWORD_LENGTH) {
    throw new Error(
      `SEED_DEMO_PASSWORD is required and must be at least ${MIN_DEMO_SEED_PASSWORD_LENGTH} characters long. ` +
        'Set it in server/.env (this variable is never given a default value).'
    );
  }
  return password;
}

// Sample fixed calendar events, seeded into the database (isDemo: true).
// They used to be hardcoded in the public API routes; they belong here as
// demo seed data until the association confirms real events.
export const FIXED_EVENTS = [
  {
    eventKey: 'evt-jan-05',
    date: '2027-01-05',
    displayDate: '5 January 2027',
    time: '06:30 AM – 09:30 AM',
    title: 'District Wushu Training Camp',
    venue: 'Sarbahal Indoor Sports Hall, Jharsuguda',
    coach: 'Coach Amit Kumar',
    category: 'TRAINING CAMP',
    status: 'upcoming',
    important: false,
    desc: 'Intensive district-wide winter conditioning, stance alignment, and Taolu/Sanda fundamentals camp.',
    details: ['Open to Sub-Junior, Junior, and Senior athletes', 'Stance endurance & flexibility clinic', 'Sanda ring footwork & pad work'],
    displayOrder: 1
  },
  {
    eventKey: 'evt-jan-10',
    date: '2027-01-10',
    displayDate: '10 January 2027',
    time: '07:00 AM – 09:00 AM',
    title: 'Weekly Wushu Training Session',
    venue: 'Brajrajnagar Wushu Training Centre',
    coach: 'Coach Rahul Singh',
    category: 'WEEKLY SESSION',
    status: 'upcoming',
    important: false,
    desc: 'Structured weekly squad session covering Changquan routines and controlled sparring drills.',
    details: ['Morning mobility & warm-up', 'Taolu weapon form checkpoints', 'Controlled Sanda sparring rounds'],
    displayOrder: 2
  },
  {
    eventKey: 'evt-jan-15',
    date: '2027-01-15',
    displayDate: '15 January 2027',
    time: '09:00 AM – 04:00 PM',
    title: 'Inter-Academy Wushu Competition',
    venue: 'Jharsuguda Martial Arts Academy, Sarbahal',
    coach: 'JDWA Technical Panel',
    category: 'COMPETITION',
    status: 'upcoming',
    important: true,
    desc: 'Friendly inter-academy ranking bouts between Sarbahal and Brajrajnagar training centres.',
    details: ['Taolu bare-hand & staff divisions', 'Sanda weight-category exhibition bouts', 'Scoring practice for junior athletes'],
    displayOrder: 3
  },
  {
    eventKey: 'evt-jan-20',
    date: '2027-01-20',
    displayDate: '20 January 2027',
    time: '08:00 AM – 06:00 PM',
    title: 'District Wushu Championship',
    venue: 'District Stadium Complex, Jharsuguda, Odisha',
    coach: 'JDWA Championship Committee',
    category: 'CHAMPIONSHIP',
    status: 'upcoming',
    important: true,
    desc: 'Flagship annual District Wushu Championship featuring Sub-Junior, Junior, and Senior categories.',
    details: ['08:00 AM — Weigh-in & athlete verification', '10:00 AM — Opening ceremony & Taolu events', '02:00 PM — Sanda finals & medal presentation'],
    displayOrder: 4
  },
  {
    eventKey: 'evt-jan-25',
    date: '2027-01-25',
    displayDate: '25 January 2027',
    time: '07:30 AM – 12:30 PM',
    title: 'Athlete Selection and Assessment',
    venue: 'Jharsuguda District Sports Hall',
    coach: 'Coach Amit Kumar & Coach Rahul Singh',
    category: 'SELECTION TRIAL',
    status: 'upcoming',
    important: true,
    desc: 'District squad assessment and fitness trials for upcoming state-level representation.',
    details: ['Physical conditioning & agility benchmarks', 'Taolu routine scoring evaluation', 'Sanda tactical sparring assessment'],
    displayOrder: 5
  },
  {
    eventKey: 'evt-nov-20',
    date: '2026-11-20',
    displayDate: '20 November 2026',
    time: '09:00 AM – 01:00 PM',
    title: 'Training & Technique Workshop',
    venue: 'Jharsuguda, Odisha',
    coach: 'Coach Amit Kumar',
    category: 'TECHNICAL CLINIC',
    status: 'completed',
    important: false,
    desc: 'Completed district-level technical workshop focused on stance alignment, Sanda ring tactics, and Taolu scoring standards.',
    details: ['42 athletes participated across 2 centres', 'Standardized pre-championship warm-up and safety protocols'],
    displayOrder: 6
  }
];

const DEMO_STARTER_EMAILS = [
  'platform@jharsugudawushu.org',
  'secretary@jharsugudawushu.org',
  'coach@jharsugudawushu.org',
  'media@jharsugudawushu.org',
  'helper@jharsugudawushu.org'
];

/**
 * Marks every record created by this seed as demo/sample content so the
 * public site can show its sample banner and labels until the association
 * confirms and replaces them with real records.
 */
async function markSeededRecordsAsDemo(associationId) {
  const filter = { associationId };
  const update = { $set: { isDemo: true } };
  await Promise.all([
    TickerItem.updateMany(filter, update),
    Member.updateMany(filter, update),
    Coach.updateMany(filter, update),
    Athlete.updateMany(filter, update),
    Dojo.updateMany(filter, update),
    TrainingSession.updateMany(filter, update),
    AchievementProfile.updateMany(filter, update),
    MedalRecord.updateMany(filter, update),
    Championship.updateMany(filter, update),
    Award.updateMany(filter, update),
    Certificate.updateMany(filter, update),
    Affiliation.updateMany(filter, update),
    SportsBody.updateMany(filter, {
      $set: {
        isDemo: true,
        verificationBadge: 'Demo Record',
        governanceNote: 'Sample entry — recognition to be confirmed by the association.'
      }
    }),
    SportsBody.updateMany(
      { associationId, bodyName: 'Wushu Association of India (WAI)' },
      { $set: { governanceRole: 'National sports federation for Wushu in India (sample listing — to be confirmed).' } }
    ),
    SportsBody.updateMany(
      { associationId, bodyName: 'Indian Olympic Association (IOA) / MYAS' },
      { $set: { governanceRole: 'National Olympic committee & Ministry of Youth Affairs and Sports framework (sample listing — to be confirmed).' } }
    ),
    SponsorPartner.updateMany(filter, update),
    NewsArticle.updateMany(filter, update),
    GalleryPhoto.updateMany(filter, update),
    GalleryVideo.updateMany(filter, update),
    PhotoAlbum.updateMany(filter, update),
    Faq.updateMany(filter, update),
    QuizQuestion.updateMany(filter, update),
    FixedEvent.updateMany(filter, update),
    HeroConfig.updateMany(filter, update),
    HomePreviewRules.updateMany(filter, update),
    AboutConfig.updateMany(filter, update),
    TrainingHubConfig.updateMany(filter, update),
    MedalStatsConfig.updateMany(filter, update),
    PartnersSummary.updateMany(filter, update),
    ContactInfo.updateMany(filter, update),
    MapConfig.updateMany(filter, update),
    EnquiryFormConfig.updateMany(filter, update),
    Association.updateOne({ _id: associationId }, update),
    User.updateMany({ email: { $in: DEMO_STARTER_EMAILS } }, update)
  ]);
}

export async function seedAssociationData({ demoPassword } = {}) {
  const resolvedDemoPassword = validateDemoSeedEnvironment({
    NODE_ENV: process.env.NODE_ENV,
    SEED_DEMO_PASSWORD: demoPassword ?? process.env.SEED_DEMO_PASSWORD
  });
  // 1. Association
  const assoc = await Association.findOneAndUpdate(
    { slug: 'jharsuguda' },
    {
      $setOnInsert: {
        slug: 'jharsuguda',
        name: 'Jharsuguda District Wushu Association',
        shortCode: 'JDWA',
        district: 'Jharsuguda',
        state: 'Odisha',
        isActive: true
      }
    },
    { new: true, upsert: true }
  );
  const associationId = assoc._id;

  // 2. Platform Settings
  await PlatformSettings.findOneAndUpdate(
    { associationId },
    {
      $setOnInsert: {
        associationId,
        ageCategoryRules: {
          refYear: 2026,
          subJunior: { min: 6, max: 11 },
          junior: { min: 12, max: 17 },
          senior: { min: 18, max: 40 }
        },
        sessionInactivityMinutes: 60,
        auditRetentionDays: 365,
        defaultTheme: 'dark',
        showEventsCalendarPublic: true,
        siteBrandName: 'JDWA',
        siteFullName: 'Jharsuguda District Wushu Association'
      }
    },
    { upsert: true }
  );

  // 3. Roles
  const roleMap = {};
  for (const r of DEFAULT_ROLES) {
    const scopeId = r.isPlatformScope ? null : associationId;
    const roleDoc = await Role.findOneAndUpdate(
      { name: r.name, associationId: scopeId },
      {
        $setOnInsert: {
          name: r.name,
          description: r.description,
          associationId: scopeId,
          isPlatformScope: r.isPlatformScope,
          isSystem: r.isSystem,
          permissions: r.permissions
        }
      },
      { new: true, upsert: true }
    );
    roleMap[r.name] = roleDoc;
  }

  // 4. Starter Named Admin Accounts
  const passwordHash = await bcrypt.hash(resolvedDemoPassword, 10);
  const starterUsers = [
    { name: 'Platform Administrator', email: 'platform@jharsugudawushu.org', role: 'Platform Admin', assoc: null },
    { name: 'Amit Kumar Sahu (Secretary)', email: 'secretary@jharsugudawushu.org', role: 'Association Admin (Secretary)', assoc: associationId },
    { name: 'Coach Amit Kumar', email: 'coach@jharsugudawushu.org', role: 'Coach', assoc: associationId },
    { name: 'Media Volunteer', email: 'media@jharsugudawushu.org', role: 'Media Volunteer', assoc: associationId },
    { name: 'Office Helper', email: 'helper@jharsugudawushu.org', role: 'Office Helper', assoc: associationId }
  ];

  for (const u of starterUsers) {
    await User.findOneAndUpdate(
      { email: u.email },
      {
        $setOnInsert: {
          name: u.name,
          email: u.email,
          passwordHash,
          roleId: roleMap[u.role]._id,
          associationId: u.assoc,
          isActive: true
        }
      },
      { upsert: true }
    );
  }

  // Fixed public calendar events (sample records stored in the database)
  for (const event of FIXED_EVENTS) {
    await FixedEvent.findOneAndUpdate(
      { associationId, eventKey: event.eventKey },
      { $set: { ...event, associationId, isDemo: true } },
      { upsert: true, new: true }
    );
  }
  await markSeededRecordsAsDemo(associationId);

  // Skip content re-seeding if HeroConfig already exists for this association
  const existingHero = await HeroConfig.findOne({ associationId }).lean();
  if (existingHero) {
    return { associationId, skippedContent: true };
  }

  // 5. Singleton CMS blocks
  await HeroConfig.create({
    associationId,
    topTagline: 'DISCIPLINE. COURAGE. COMMUNITY.',
    headlineLine1: 'ROOTED IN DISCIPLINE.',
    headlineLine2: 'BUILT FOR GREATNESS.',
    associationSubtitle: 'Jharsuguda District Wushu Association',
    introDescription:
      'Discover the art of Wushu. Connect with our community, explore training centres and follow the journey from practice to podium.',
    heroShowcasePhoto: '/images/hero-kick.svg',
    heroPhotoTitle: 'Wushu Athlete — High Side Kick',
    heroPhotoDescription: 'Traditional red silk Wushu uniform demonstration showcasing balance, extension, and discipline.',
    heroPhotoAlt: 'Wushu athlete in red silk uniform performing a high side kick',
    stripLocationLabel: 'JHARSUGUDA, ODISHA',
    stripDisciplinesLabel: 'SANDA + TAOLU',
    stripMottoLabel: 'STRENGTH THROUGH PRACTICE',
    stripCaption: 'District showcase • Sanda & Taolu disciplines (sample photographs — click any photo to enlarge)',
    stripPhotographs: [
      {
        url: '/images/sanda-sparring.svg',
        title: 'Sanda — Full-Contact Sparring',
        description: 'Sanda athletes competing on the tournament lei tai platform with protective gear.',
        alt: 'Wushu Sanda athletes sparring on tournament platform'
      },
      {
        url: '/images/taolu-sword.svg',
        title: 'Taolu — Straight Sword Form',
        description: 'Taolu athlete performing a dynamic Jianshu straight sword leap.',
        alt: 'Wushu Taolu athlete performing straight sword leap'
      }
    ],
    primaryButtonLabel: 'Explore dojos',
    primaryButtonLink: '/dojos',
    championshipsButtonLabel: 'Championships',
    registrationButtonLabel: 'Register / Enquire'
  });

  await HomePreviewRules.create({
    associationId,
    latestNewsCardsShown: 3,
    faqsShownInAccordion: 4,
    awardsNamedInSummary: 3,
    featuredRecordId: '',
    galleryAndMemberOrder: 1
  });

  await AboutConfig.create({
    associationId,
    sectionHeading: 'More than a sport. A way forward.',
    leadStatement: 'A home for Wushu in Jharsuguda — bringing athletes, coaches and the community together.',
    ourHistory:
      'The Jharsuguda District Wushu Association is dedicated to promoting and developing Wushu across the district. It aims to nurture young talent, encourage participation in competitions and build a strong sporting community.',
    visionAndMission:
      'To nurture confident athletes through disciplined training, fair competition and a shared respect for Wushu.',
    objective01: 'Make Wushu accessible',
    objective02: 'Support athletes and coaches',
    objective03: 'Build a culture of sportsmanship',
    showcasePhotographs: [
      { url: '/images/training-hall.svg', title: 'Association Training Hall', description: 'Spacious training mat setup for district Wushu conditioning and forms.', alt: 'Wide view of Wushu training hall' },
      { url: '/images/group-practice.svg', title: 'Group Conditioning & Stances', description: 'Synchronized horse-stance and basic forms training with district athletes.', alt: 'Group Wushu training session' },
      { url: '/images/trophy-shelf.svg', title: 'Association Trophies & Honours', description: 'Awards and championship trophies representing years of district dedication.', alt: 'Championship trophy shelf' }
    ]
  });

  await TrainingHubConfig.create({
    associationId,
    panelHeading: 'Training Centres, Schedules & Sessions',
    weeklySchedule: 'Mon/Wed/Fri: Taolu Forms (6:00 AM) • Tue/Thu/Sat: Sanda Conditioning (5:30 PM)',
    monthlyScheduleAndCoaches: '1st Sunday: Inter-Academy Assessment • Coaches: Amit Kumar, Rahul Singh, Sunita Pradhan, Deepak Behera'
  });

  await MedalStatsConfig.create({
    associationId,
    statisticsHeading: 'Championships & Medal Statistics',
    introductoryText: 'All medal totals and championship breakdowns below are calculated directly from association records.',
    medalFilterLabels: 'All Winners; Gold, Silver, Bronze Medal Winners',
    searchPlaceholder: 'Search athlete name...',
    showChampionshipAndYearFilters: true,
    showMedalTotalsAndBreakdowns: true
  });

  await PartnersSummary.create({
    associationId,
    partnersAndSupportersList:
      'Community Sports Supporters / Local Training Partners / Youth Development Supporters / Sports Equipment Partners / Community Outreach Partners.'
  });

  await ContactInfo.create({
    associationId,
    sectionHeading: 'Step onto the mat.',
    introPrompt: 'Have a question about training, events or the association? Send us a message.',
    officeDetails: 'Jharsuguda District Wushu Association, Jharsuguda Town, Odisha - 768201, +91 98610 00003 (demo), contact@jharsugudawushu.org',
    socialProfiles: 'Instagram @jharsugudawushu\nFacebook Jharsuguda District Wushu Association\nYouTube Jharsuguda Wushu',
    locationCardDetails: 'Jharsuguda Town, Jharsuguda District, Odisha, India - 768201',
    officeHours: 'Mon – Sat • 10:00 AM – 06:00 PM'
  });

  await MapConfig.create({
    associationId,
    mapSectionHeading: 'Find us here.',
    mapLocation: '83.98,21.84,84.04,21.88',
    mapButtonLabel: 'Open map',
    showMap: true
  });

  await EnquiryFormConfig.create({
    associationId,
    formHeading: 'Send an enquiry',
    fullNameEnabled: true,
    emailEnabled: true,
    phoneEnabled: true,
    enquiryTypeOptions: ['Training & Dojo Admission', 'Events & Championships', 'General Association Enquiry'],
    messageEnabled: true,
    consentNote: 'By sending, you agree to be contacted about your enquiry.',
    submitButtonLabel: 'Send message',
    successMessage: 'Thank you — your enquiry has been recorded.',
    recipientEmail: ''
  });

  // 6. Dojos (2 listed centres)
  const dojos = await Dojo.insertMany([
    {
      associationId,
      centreTag: 'CENTRE 01 • AFFILIATED DOJO',
      name: 'Jharsuguda Martial Arts Academy',
      fullAddress: 'Sarbahal, Jharsuguda, Odisha - 768201',
      areaTown: 'Sarbahal, Jharsuguda',
      headCoachName: 'Coach Amit Kumar',
      contactPhone: '+91 98610 00001 (demo)',
      trainingHours: 'Mon – Sat • 06:00 AM – 08:30 AM & 05:00 PM – 07:30 PM',
      centrePhoto: '/images/dojo-sarbahal.svg',
      centrePhotoAlt: 'Jharsuguda Martial Arts Academy training hall in Sarbahal',
      mapLocation: '83.99,21.84,84.03,21.87',
      contactEmail: 'sarbahal@jharsugudawushu.org',
      overview: 'Primary Taolu and foundational Wushu conditioning centre serving Sarbahal and central Jharsuguda.',
      contactButtonLabel: 'Contact centre',
      disciplinesOffered: 'Both',
      facilities: 'Regulation Wushu mat floor, weapons rack, mirrors, changing area, protective Sanda gear',
      publicationStatus: 'Published',
      isVisible: true
    },
    {
      associationId,
      centreTag: 'CENTRE 02 • AFFILIATED DOJO',
      name: 'Brajrajnagar Wushu Training Centre',
      fullAddress: 'Brajrajnagar, Jharsuguda, Odisha - 768216',
      areaTown: 'Brajrajnagar, Jharsuguda',
      headCoachName: 'Coach Rahul Singh',
      contactPhone: '+91 98610 00002 (demo)',
      trainingHours: 'Mon – Sat • 06:00 AM – 08:00 AM & 05:30 PM – 07:30 PM',
      centrePhoto: '/images/dojo-brajrajnagar.svg',
      centrePhotoAlt: 'Brajrajnagar Wushu Training Centre',
      mapLocation: '83.90,21.81,83.94,21.84',
      contactEmail: 'brajrajnagar@jharsugudawushu.org',
      overview: 'Dedicated Sanda sparring and youth Taolu development centre in Brajrajnagar.',
      contactButtonLabel: 'Contact centre',
      disciplinesOffered: 'Both',
      facilities: 'Sanda sparring pads, heavy bags, conditioning mat area, first-aid station',
      publicationStatus: 'Published',
      isVisible: true
    }
  ]);

  // 7. Training Sessions (5 sessions: 3 upcoming, 2 completed)
  await TrainingSession.insertMany([
    {
      associationId,
      title: 'Morning Taolu Stances & Changquan Conditioning',
      sessionDate: new Date('2027-01-12'),
      timeWindow: '06:00 AM – 08:00 AM',
      dojoId: dojos[0]._id,
      academyName: 'Jharsuguda Martial Arts Academy',
      location: 'Sarbahal, Jharsuguda, Odisha',
      assignedCoach: 'Coach Amit Kumar',
      category: 'Taolu • Junior & Senior',
      participatingTrainees: 34,
      status: 'Upcoming',
      description: 'Foundational horse-stance endurance, jumping kicks, and Changquan routine synchronisation.',
      sessionPhoto: '/images/group-practice.svg',
      sessionPhotoAlt: 'Morning Taolu practice',
      isVisible: true
    },
    {
      associationId,
      title: 'Sanda Sparring & Defensive Ring Footwork',
      sessionDate: new Date('2027-01-14'),
      timeWindow: '05:30 PM – 07:30 PM',
      dojoId: dojos[1]._id,
      academyName: 'Brajrajnagar Wushu Training Centre',
      location: 'Brajrajnagar, Jharsuguda, Odisha',
      assignedCoach: 'Coach Rahul Singh',
      category: 'Sanda • All Weight Classes',
      participatingTrainees: 28,
      status: 'Upcoming',
      description: 'Pad drills, takedown defense, and controlled 2-minute sparring rounds for championship readiness.',
      sessionPhoto: '/images/sanda-sparring.svg',
      sessionPhotoAlt: 'Sanda sparring session',
      isVisible: true
    },
    {
      associationId,
      title: 'Weapons Mastery: Gunshu & Jianshu Clinic',
      sessionDate: new Date('2027-01-18'),
      timeWindow: '06:30 AM – 08:30 AM',
      dojoId: dojos[0]._id,
      academyName: 'Belpahar Youth Wushu Centre (Demo)',
      location: 'Belpahar, Jharsuguda, Odisha',
      assignedCoach: 'Coach Deepak Behera',
      category: 'Taolu Weapons • Sub-Junior & Junior',
      participatingTrainees: 22,
      status: 'Upcoming',
      description: 'Staff control, straight sword wrist mechanics, and competition form pacing.',
      sessionPhoto: '/images/taolu-sword.svg',
      sessionPhotoAlt: 'Weapons mastery clinic',
      isVisible: true
    },
    {
      associationId,
      title: 'Pre-Winter Mobility & Stance Workshop',
      sessionDate: new Date('2026-11-20'),
      timeWindow: '07:00 AM – 10:00 AM',
      dojoId: dojos[0]._id,
      academyName: 'Jharsuguda Martial Arts Academy',
      location: 'Sarbahal, Jharsuguda, Odisha',
      assignedCoach: 'Coach Amit Kumar',
      category: 'All Categories',
      participatingTrainees: 42,
      status: 'Completed',
      description: 'Completed district-wide mobility, injury-prevention, and scoring standards workshop.',
      sessionPhoto: '/images/training-hall.svg',
      sessionPhotoAlt: 'Mobility workshop',
      isVisible: true
    },
    {
      associationId,
      title: 'Grassroots Cadet Introduction Camp',
      sessionDate: new Date('2026-10-05'),
      timeWindow: '04:30 PM – 06:30 PM',
      dojoId: dojos[1]._id,
      academyName: 'Brajrajnagar Wushu Training Centre',
      location: 'Brajrajnagar, Jharsuguda, Odisha',
      assignedCoach: 'Coach Rahul Singh',
      category: 'Sub-Junior Beginners',
      participatingTrainees: 36,
      status: 'Completed',
      description: 'Completed introductory Wushu camp for new school-age trainees across Brajrajnagar.',
      sessionPhoto: '/images/group-practice.svg',
      sessionPhotoAlt: 'Grassroots cadet camp',
      isVisible: true
    }
  ]);

  // 8. Members (7 members)
  await Member.insertMany([
    {
      associationId,
      fullName: 'Rajesh Kumar Patel',
      designation: 'President',
      ageStatusNote: 'To be updated',
      roleBiography: "Leads the association's strategic vision, oversees district championships and coordinates with state sports authorities.",
      contactInfo: 'Via Association Office (+91 98610 00003)',
      profilePhoto: '/images/avatar-member.svg',
      profilePhotoAlt: 'Rajesh Kumar Patel',
      displayOrder: 1,
      isVisible: true
    },
    {
      associationId,
      fullName: 'Sunita Pradhan',
      designation: 'Vice President',
      ageStatusNote: 'To be updated',
      roleBiography: "Supports executive leadership and champions youth and women's Wushu athlete development across Jharsuguda.",
      contactInfo: 'Via Association Office (+91 98610 00003)',
      profilePhoto: '/images/avatar-member.svg',
      profilePhotoAlt: 'Sunita Pradhan',
      displayOrder: 2,
      isVisible: true
    },
    {
      associationId,
      fullName: 'Amit Kumar Sahu',
      designation: 'General Secretary',
      ageStatusNote: 'To be updated',
      roleBiography: 'Manages official association administration, athlete registration records, affiliations, and inter-district communications.',
      contactInfo: 'contact@jharsugudawushu.org',
      profilePhoto: '/images/avatar-member.svg',
      profilePhotoAlt: 'Amit Kumar Sahu',
      displayOrder: 3,
      isVisible: true
    },
    {
      associationId,
      fullName: 'Rakesh Nayak',
      designation: 'Joint Secretary',
      ageStatusNote: 'To be updated',
      roleBiography: 'Coordinates executive committee meetings, competition logistics, and district-wide training workshops.',
      contactInfo: 'Via Association Office (+91 98610 00003)',
      profilePhoto: '/images/avatar-member.svg',
      profilePhotoAlt: 'Rakesh Nayak',
      displayOrder: 4,
      isVisible: true
    },
    {
      associationId,
      fullName: 'Priyanka Mishra',
      designation: 'Treasurer',
      ageStatusNote: 'To be updated',
      roleBiography: 'Oversees financial records, championship budgets, and transparent resource allocation for athletes.',
      contactInfo: 'Via Association Office (+91 98610 00003)',
      profilePhoto: '/images/avatar-member.svg',
      profilePhotoAlt: 'Priyanka Mishra',
      displayOrder: 5,
      isVisible: true
    },
    {
      associationId,
      fullName: 'Deepak Behera',
      designation: 'Executive Committee',
      ageStatusNote: 'To be updated',
      roleBiography: 'Supports event organisation, athlete coordination, and local community sports outreach.',
      contactInfo: 'Via Association Office (+91 98610 00003)',
      profilePhoto: '/images/avatar-member.svg',
      profilePhotoAlt: 'Deepak Behera',
      displayOrder: 6,
      isVisible: true
    },
    {
      associationId,
      fullName: 'Anil Kisan',
      designation: 'Executive Committee',
      ageStatusNote: 'To be updated',
      roleBiography: 'Supports event organisation, athlete coordination, and local community sports outreach.',
      contactInfo: 'Via Association Office (+91 98610 00003)',
      profilePhoto: '/images/avatar-member.svg',
      profilePhotoAlt: 'Anil Kisan',
      displayOrder: 7,
      isVisible: true
    }
  ]);

  // 9. Coaches (4 coaches)
  await Coach.insertMany([
    {
      associationId,
      coachName: 'Coach Amit Kumar',
      designation: 'Head Taolu & Conditioning Coach',
      coachingExperience: '11 Years Coaching Experience',
      assignedTrainingCentre: 'Jharsuguda Martial Arts Academy (Sarbahal)',
      coachingBio: 'Specialises in Changquan, Jianshu, and youth foundational stance mechanics across district squads.',
      coachPhoto: '/images/avatar-coach.svg',
      coachPhotoAlt: 'Coach Amit Kumar',
      certificationDetails: 'NIS Certified Wushu Coach (Demo Ref)',
      displayOrder: 1,
      isVisible: true
    },
    {
      associationId,
      coachName: 'Coach Rahul Singh',
      designation: 'Senior Sanda & Ring Tactics Coach',
      coachingExperience: '9 Years Coaching Experience',
      assignedTrainingCentre: 'Brajrajnagar Wushu Training Centre',
      coachingBio: 'Leads full-contact Sanda sparring, defensive takedown drills, and competitive bout conditioning.',
      coachPhoto: '/images/avatar-coach.svg',
      coachPhotoAlt: 'Coach Rahul Singh',
      certificationDetails: 'State Level Sanda (Demo Ref)',
      displayOrder: 2,
      isVisible: true
    },
    {
      associationId,
      coachName: 'Coach Sunita Pradhan',
      designation: 'Women & Sub-Junior Development Coach',
      coachingExperience: '8 Years Coaching Experience',
      assignedTrainingCentre: 'Jharsuguda Martial Arts Academy (Sarbahal)',
      coachingBio: "Focuses on Sub-Junior coordination, flexibility, and encouraging girls' participation in Wushu.",
      coachPhoto: '/images/avatar-coach.svg',
      coachPhotoAlt: 'Coach Sunita Pradhan',
      certificationDetails: 'District Youth Coaching Certificate (Demo Ref)',
      displayOrder: 3,
      isVisible: true
    },
    {
      associationId,
      coachName: 'Coach Deepak Behera',
      designation: 'Assistant Weapons & Fitness Coach',
      coachingExperience: '6 Years Coaching Experience',
      assignedTrainingCentre: 'Brajrajnagar Wushu Training Centre',
      coachingBio: 'Conducts morning Gunshu staff conditioning and inter-academy fitness assessments.',
      coachPhoto: '/images/avatar-coach.svg',
      coachPhotoAlt: 'Coach Deepak Behera',
      certificationDetails: 'Taolu Weapons Instructor (Demo Ref)',
      displayOrder: 4,
      isVisible: true
    }
  ]);

  // 10. Registered Athletes (13 athletes; Vikram Mahato intentionally missing DOB -> Needs Updating)
  const athletes = await Athlete.insertMany([
    { associationId, fullName: 'Aarav Sharma', dateOfBirth: '2010-05-14', affiliatedDojoId: dojos[0]._id, centreName: 'Jharsuguda Martial Arts Academy', primaryDiscipline: 'Taolu (Changquan & Jianshu)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Aarav Sharma', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Riya Patel', dateOfBirth: '2006-08-22', affiliatedDojoId: dojos[1]._id, centreName: 'Brajrajnagar Wushu Training Centre', primaryDiscipline: 'Taolu (Nanquan)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Riya Patel', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Aditya Das', dateOfBirth: '2011-01-01', affiliatedDojoId: dojos[0]._id, centreName: 'Jharsuguda Martial Arts Academy', primaryDiscipline: 'Sanda (56 kg)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Aditya Das', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Sneha Mishra', dateOfBirth: '2015-03-19', affiliatedDojoId: dojos[1]._id, centreName: 'Brajrajnagar Wushu Training Centre', primaryDiscipline: 'Taolu (Taijiquan)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Sneha Mishra', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Rahul Verma', dateOfBirth: '2004-11-03', affiliatedDojoId: dojos[1]._id, centreName: 'Brajrajnagar Wushu Training Centre', primaryDiscipline: 'Sanda (60 kg)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Rahul Verma', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Ananya Singh', dateOfBirth: '2011-09-10', affiliatedDojoId: dojos[0]._id, centreName: 'Jharsuguda Martial Arts Academy', primaryDiscipline: 'Taolu (Gunshu Staff)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Ananya Singh', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Karan Sahu', dateOfBirth: '2010-02-27', affiliatedDojoId: dojos[1]._id, centreName: 'Brajrajnagar Wushu Training Centre', primaryDiscipline: 'Sanda (52 kg)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Karan Sahu', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Priya Nayak', dateOfBirth: '2015-07-04', affiliatedDojoId: dojos[0]._id, centreName: 'Jharsuguda Martial Arts Academy', primaryDiscipline: 'Sanda (48 kg)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Priya Nayak', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Arjun Gupta', dateOfBirth: '2005-04-15', affiliatedDojoId: dojos[0]._id, centreName: 'Jharsuguda Martial Arts Academy', primaryDiscipline: 'Taolu (Daoshu)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Arjun Gupta', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Meera Das', dateOfBirth: '2010-12-18', affiliatedDojoId: dojos[1]._id, centreName: 'Brajrajnagar Wushu Training Centre', primaryDiscipline: 'Taolu (Qiangshu)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Meera Das', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Rohit Kumar', dateOfBirth: '2003-06-30', affiliatedDojoId: dojos[1]._id, centreName: 'Brajrajnagar Wushu Training Centre', primaryDiscipline: 'Sanda (65 kg)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Rohit Kumar', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Ishita Patnaik', dateOfBirth: '2016-10-08', affiliatedDojoId: dojos[0]._id, centreName: 'Jharsuguda Martial Arts Academy', primaryDiscipline: 'Taolu (Jianshu)', athletePhoto: '/images/avatar-athlete.svg', athletePhotoAlt: 'Ishita Patnaik', publishConsent: true, isVisible: true },
    { associationId, fullName: 'Vikram Mahato', dateOfBirth: '', affiliatedDojoId: dojos[0]._id, centreName: 'Jharsuguda Martial Arts Academy', primaryDiscipline: 'Taolu (Foundations)', athletePhoto: '', athletePhotoAlt: 'Vikram Mahato', publishConsent: false, isVisible: true }
  ]);

  const athByName = Object.fromEntries(athletes.map((a) => [a.fullName, a]));

  // 11. Championships (5 championships: 2 Conducted, 3 Participated)
  const championships = await Championship.insertMany([
    {
      associationId,
      name: 'Odisha State Wushu Championship 2025',
      associationRole: 'Participated',
      championshipDates: '14–16 November 2025',
      venue: 'Kalinga Indoor Stadium',
      cityState: 'Bhubaneswar, Odisha',
      overviewDescription: 'State-level championship bringing together top district squads across Odisha in Taolu and Sanda.',
      eventHighlights: 'Jharsuguda squad secured 2 Gold, 2 Silver, and 2 Bronze medals across Junior and Senior divisions.',
      championshipPhoto: '/images/podium.svg',
      championshipPhotoAlt: 'Odisha State Wushu Championship 2025',
      isVisible: true
    },
    {
      associationId,
      name: 'District Wushu Championship 2025',
      associationRole: 'Conducted',
      championshipDates: '18–19 August 2025',
      venue: 'Jharsuguda District Sports Hall',
      cityState: 'Jharsuguda, Odisha',
      overviewDescription: 'Annual flagship district championship conducted by JDWA to select talent for state representation.',
      eventHighlights: 'Over 85 athletes from Sarbahal and Brajrajnagar competed across Sub-Junior, Junior, and Senior brackets.',
      championshipPhoto: '/images/sanda-sparring.svg',
      championshipPhotoAlt: 'District Wushu Championship 2025',
      isVisible: true
    },
    {
      associationId,
      name: 'East Zone Wushu Championship 2025',
      associationRole: 'Participated',
      championshipDates: '10–13 October 2025',
      venue: 'Patliputra Sports Complex',
      cityState: 'Patna, Bihar',
      overviewDescription: 'Regional zonal championship featuring medalists from eastern Indian states.',
      eventHighlights: 'Strong podium showing in Junior Taolu and Senior Daoshu categories.',
      championshipPhoto: '/images/taolu-sword.svg',
      championshipPhotoAlt: 'East Zone Wushu Championship 2025',
      isVisible: true
    },
    {
      associationId,
      name: 'National Wushu Championship 2024',
      associationRole: 'Participated',
      championshipDates: '02–06 December 2024',
      venue: 'Indira Gandhi Indoor Arena',
      cityState: 'New Delhi, India',
      overviewDescription: 'National championship showcasing state-selected athletes in Taolu forms and Sanda bouts.',
      eventHighlights: 'Two Jharsuguda athletes reached podium bronze positions in national brackets.',
      championshipPhoto: '/images/podium.svg',
      championshipPhotoAlt: 'National Wushu Championship 2024',
      isVisible: true
    },
    {
      associationId,
      name: 'Jharsuguda District Sports Festival 2024',
      associationRole: 'Conducted',
      championshipDates: '22–23 September 2024',
      venue: 'Sarbahal Grounds & Indoor Hall',
      cityState: 'Jharsuguda, Odisha',
      overviewDescription: 'Multi-sport district festival where JDWA conducted official Wushu demonstration and medal events.',
      eventHighlights: 'Introduced 120+ school students to Wushu fundamentals and awarded 4 medalists.',
      championshipPhoto: '/images/trophy-shelf.svg',
      championshipPhotoAlt: 'Jharsuguda District Sports Festival 2024',
      isVisible: true
    }
  ]);

  const chByName = Object.fromEntries(championships.map((c) => [c.name, c]));

  // 12. Medal Records (Exact 8 Gold, 7 Silver, 7 Bronze = 22 Medals across 5 Championships)
  await MedalRecord.insertMany([
    { associationId, athleteId: athByName['Aarav Sharma']._id, championshipId: chByName['Odisha State Wushu Championship 2025']._id, year: 2025, event: 'Junior Changquan', achievementDate: new Date('2025-11-16'), medal: 'Gold', isVisible: true },
    { associationId, athleteId: athByName['Aarav Sharma']._id, championshipId: chByName['District Wushu Championship 2025']._id, year: 2025, event: 'Junior Jianshu', achievementDate: new Date('2025-08-19'), medal: 'Gold', isVisible: true },
    { associationId, athleteId: athByName['Aarav Sharma']._id, championshipId: chByName['East Zone Wushu Championship 2025']._id, year: 2025, event: 'Junior Changquan', achievementDate: new Date('2025-10-12'), medal: 'Silver', isVisible: true },

    { associationId, athleteId: athByName['Riya Patel']._id, championshipId: chByName['Odisha State Wushu Championship 2025']._id, year: 2025, event: 'Senior Nanquan', achievementDate: new Date('2025-11-16'), medal: 'Gold', isVisible: true },
    { associationId, athleteId: athByName['Riya Patel']._id, championshipId: chByName['National Wushu Championship 2024']._id, year: 2024, event: 'Senior Nanquan', achievementDate: new Date('2024-12-05'), medal: 'Bronze', isVisible: true },

    { associationId, athleteId: athByName['Aditya Das']._id, championshipId: chByName['District Wushu Championship 2025']._id, year: 2025, event: 'Sanda 56 kg', achievementDate: new Date('2025-08-19'), medal: 'Gold', isVisible: true },
    { associationId, athleteId: athByName['Aditya Das']._id, championshipId: chByName['Jharsuguda District Sports Festival 2024']._id, year: 2024, event: 'Sanda 52 kg', achievementDate: new Date('2024-09-23'), medal: 'Gold', isVisible: true },

    { associationId, athleteId: athByName['Sneha Mishra']._id, championshipId: chByName['East Zone Wushu Championship 2025']._id, year: 2025, event: 'Sub-Junior Taijiquan', achievementDate: new Date('2025-10-11'), medal: 'Gold', isVisible: true },
    { associationId, athleteId: athByName['Sneha Mishra']._id, championshipId: chByName['District Wushu Championship 2025']._id, year: 2025, event: 'Sub-Junior Taijiquan', achievementDate: new Date('2025-08-19'), medal: 'Gold', isVisible: true },

    { associationId, athleteId: athByName['Rahul Verma']._id, championshipId: chByName['Odisha State Wushu Championship 2025']._id, year: 2025, event: 'Sanda 60 kg', achievementDate: new Date('2025-11-16'), medal: 'Silver', isVisible: true },
    { associationId, athleteId: athByName['Rahul Verma']._id, championshipId: chByName['Jharsuguda District Sports Festival 2024']._id, year: 2024, event: 'Sanda 60 kg', achievementDate: new Date('2024-09-23'), medal: 'Gold', isVisible: true },

    { associationId, athleteId: athByName['Ananya Singh']._id, championshipId: chByName['East Zone Wushu Championship 2025']._id, year: 2025, event: 'Junior Gunshu', achievementDate: new Date('2025-10-12'), medal: 'Silver', isVisible: true },
    { associationId, athleteId: athByName['Ananya Singh']._id, championshipId: chByName['District Wushu Championship 2025']._id, year: 2025, event: 'Junior Gunshu', achievementDate: new Date('2025-08-19'), medal: 'Silver', isVisible: true },

    { associationId, athleteId: athByName['Karan Sahu']._id, championshipId: chByName['District Wushu Championship 2025']._id, year: 2025, event: 'Sanda 52 kg', achievementDate: new Date('2025-08-19'), medal: 'Silver', isVisible: true },
    { associationId, athleteId: athByName['Karan Sahu']._id, championshipId: chByName['National Wushu Championship 2024']._id, year: 2024, event: 'Junior Sanda 48 kg', achievementDate: new Date('2024-12-05'), medal: 'Bronze', isVisible: true },

    { associationId, athleteId: athByName['Priya Nayak']._id, championshipId: chByName['Odisha State Wushu Championship 2025']._id, year: 2025, event: 'Sub-Junior Sanda 48 kg', achievementDate: new Date('2025-11-15'), medal: 'Silver', isVisible: true },

    { associationId, athleteId: athByName['Arjun Gupta']._id, championshipId: chByName['East Zone Wushu Championship 2025']._id, year: 2025, event: 'Senior Daoshu', achievementDate: new Date('2025-10-12'), medal: 'Bronze', isVisible: true },
    { associationId, athleteId: athByName['Arjun Gupta']._id, championshipId: chByName['Jharsuguda District Sports Festival 2024']._id, year: 2024, event: 'Senior Daoshu', achievementDate: new Date('2024-09-23'), medal: 'Silver', isVisible: true },

    { associationId, athleteId: athByName['Meera Das']._id, championshipId: chByName['District Wushu Championship 2025']._id, year: 2025, event: 'Junior Qiangshu', achievementDate: new Date('2025-08-19'), medal: 'Bronze', isVisible: true },

    { associationId, athleteId: athByName['Rohit Kumar']._id, championshipId: chByName['Odisha State Wushu Championship 2025']._id, year: 2025, event: 'Sanda 65 kg', achievementDate: new Date('2025-11-16'), medal: 'Bronze', isVisible: true },
    { associationId, athleteId: athByName['Rohit Kumar']._id, championshipId: chByName['Jharsuguda District Sports Festival 2024']._id, year: 2024, event: 'Sanda 65 kg', achievementDate: new Date('2024-09-23'), medal: 'Bronze', isVisible: true },

    { associationId, athleteId: athByName['Ishita Patnaik']._id, championshipId: chByName['District Wushu Championship 2025']._id, year: 2025, event: 'Sub-Junior Jianshu', achievementDate: new Date('2025-08-19'), medal: 'Bronze', isVisible: true }
  ]);

  // 13. Achievement Profiles (12 profiles linked to Athlete records)
  await AchievementProfile.insertMany([
    { associationId, athleteId: athByName['Aarav Sharma']._id, primaryMedalTier: 'Gold', activeAchievementYears: '2024 – 2025', achievementStory: 'Aarav began training at Jharsuguda Martial Arts Academy in 2022 and quickly rose to become a consistent Taolu gold medalist at district and state meets.', awardsReceived: ['Best Wushu Athlete Award (2025)'], isVisible: true },
    { associationId, athleteId: athByName['Riya Patel']._id, primaryMedalTier: 'Gold', activeAchievementYears: '2024 – 2025', achievementStory: 'Known for explosive power and crisp stances, Riya leads senior women Taolu conditioning in Sarbahal.', awardsReceived: ['Outstanding Performance Award (2025)'], isVisible: true },
    { associationId, athleteId: athByName['Aditya Das']._id, primaryMedalTier: 'Gold', activeAchievementYears: '2024 – 2025', achievementStory: 'Aditya combines disciplined boxing combinations with sharp takedown timing on the Sanda platform.', awardsReceived: ['District Sports Excellence Award (2025)'], isVisible: true },
    { associationId, athleteId: athByName['Sneha Mishra']._id, primaryMedalTier: 'Gold', activeAchievementYears: '2024 – 2025', achievementStory: 'Sneha earned top marks for balance and fluidity in Sub-Junior Taijiquan forms.', awardsReceived: ['Rising Star Award (2025)'], isVisible: true },
    { associationId, athleteId: athByName['Rahul Verma']._id, primaryMedalTier: 'Silver', activeAchievementYears: '2024 – 2025', achievementStory: 'A resilient senior Sanda competitor representing Brajrajnagar Wushu Training Centre.', awardsReceived: ['Best Team Performance Award (2025)'], isVisible: true },
    { associationId, athleteId: athByName['Ananya Singh']._id, primaryMedalTier: 'Silver', activeAchievementYears: '2024 – 2025', achievementStory: 'Ananya specializes in Gunshu staff routines and mentors younger cadets in weapon safety.', awardsReceived: ['District Sports Excellence Award (2024)'], isVisible: true },
    { associationId, athleteId: athByName['Karan Sahu']._id, primaryMedalTier: 'Silver', activeAchievementYears: '2024 – 2025', achievementStory: 'Karan reached the finals in back-to-back district and state Sanda brackets.', awardsReceived: [], isVisible: true },
    { associationId, athleteId: athByName['Priya Nayak']._id, primaryMedalTier: 'Silver', activeAchievementYears: '2025', achievementStory: 'Priya earned a silver medal in her maiden state championship appearance.', awardsReceived: ['Rising Star Award (2025)'], isVisible: true },
    { associationId, athleteId: athByName['Arjun Gupta']._id, primaryMedalTier: 'Bronze', activeAchievementYears: '2024 – 2025', achievementStory: 'Arjun brings precision and speed to broadsword routines across district and zonal tournaments.', awardsReceived: [], isVisible: true },
    { associationId, athleteId: athByName['Meera Das']._id, primaryMedalTier: 'Bronze', activeAchievementYears: '2025', achievementStory: 'Meera secured a podium finish in spear choreography at the 2025 District Championship.', awardsReceived: [], isVisible: true },
    { associationId, athleteId: athByName['Rohit Kumar']._id, primaryMedalTier: 'Bronze', activeAchievementYears: '2024 – 2025', achievementStory: 'Rohit is a senior heavyweight Sanda athlete known for strong defensive ring control.', awardsReceived: ['Best Team Performance Award (2024)'], isVisible: true },
    { associationId, athleteId: athByName['Ishita Patnaik']._id, primaryMedalTier: 'Bronze', activeAchievementYears: '2025', achievementStory: 'Ishita won bronze in Sub-Junior straight sword at the District Championship 2025.', awardsReceived: [], isVisible: true }
  ]);

  // 14. Awards (7 awards)
  await Award.insertMany([
    { associationId, awardTitle: 'Best Wushu Athlete Award', recipientName: 'Aarav Sharma', categoryRole: 'Junior Athlete (U-17) • Taolu', yearReceived: 2025, associatedEvent: 'Odisha State Wushu Championship 2025', awardDescription: 'Awarded for securing multiple gold medals across state and district Taolu events with exemplary discipline.', awardPhoto: '/images/trophy-shelf.svg', awardPhotoAlt: 'Best Wushu Athlete Award', isVisible: true },
    { associationId, awardTitle: 'Outstanding Performance Award', recipientName: 'Riya Patel', categoryRole: 'Senior Athlete • Nanquan', yearReceived: 2025, associatedEvent: 'Odisha State Wushu Championship 2025', awardDescription: 'Recognised for highest technical score in Senior Women Nanquan forms.', awardPhoto: '/images/podium.svg', awardPhotoAlt: 'Outstanding Performance Award', isVisible: true },
    { associationId, awardTitle: 'Best Coach Award', recipientName: 'Coach Amit Kumar', categoryRole: 'Head Coach • Jharsuguda Martial Arts Academy', yearReceived: 2025, associatedEvent: 'District Wushu Championship 2025', awardDescription: 'Honoured for coaching 12 district and state medalists and standardizing grassroots conditioning.', awardPhoto: '/images/training-hall.svg', awardPhotoAlt: 'Best Coach Award', isVisible: true },
    { associationId, awardTitle: 'District Sports Excellence Award', recipientName: 'Aditya Das', categoryRole: 'Junior Athlete (U-17) • Sanda', yearReceived: 2025, associatedEvent: 'District Wushu Championship 2025', awardDescription: 'Presented for undefeated Sanda bouts across two consecutive district tournaments.', awardPhoto: '/images/sanda-sparring.svg', awardPhotoAlt: 'District Sports Excellence Award', isVisible: true },
    { associationId, awardTitle: 'Rising Star Award', recipientName: 'Sneha Mishra & Priya Nayak', categoryRole: 'Sub-Junior Athletes (U-14)', yearReceived: 2025, associatedEvent: 'East Zone Wushu Championship 2025', awardDescription: 'Celebrating standout debut podium finishes at zonal and state championships.', awardPhoto: '/images/taolu-sword.svg', awardPhotoAlt: 'Rising Star Award', isVisible: true },
    { associationId, awardTitle: 'Best Team Performance Award', recipientName: 'JDWA Senior & Junior Squad', categoryRole: 'District Representative Team', yearReceived: 2025, associatedEvent: 'Odisha State Wushu Championship 2025', awardDescription: 'Awarded to the Jharsuguda contingent for overall sportsmanship and medal tally.', awardPhoto: '/images/group-practice.svg', awardPhotoAlt: 'Best Team Performance Award', isVisible: true },
    { associationId, awardTitle: 'Outstanding Contribution to Wushu Award', recipientName: 'Rajesh Kumar Patel & Executive Committee', categoryRole: 'Association Leadership', yearReceived: 2024, associatedEvent: 'Jharsuguda District Sports Festival 2024', awardDescription: 'Recognising sustained community outreach and youth sports promotion in Jharsuguda.', awardPhoto: '/images/trophy-shelf.svg', awardPhotoAlt: 'Outstanding Contribution Award', isVisible: true }
  ]);

  // 15. Certificates (8 demo certificates)
  await Certificate.insertMany([
    { associationId, certificateCode: 'DEMO-JDWA-CERT-001', title: 'Gold Medal Achievement Certificate', athleteName: 'Aarav Sharma', issuingOrganisation: 'Jharsuguda District Wushu Association (DEMO)', eventAchievement: 'District Wushu Championship 2025 — Junior Jianshu', issueDate: new Date('2025-08-19'), borderStyle: 'Gold', isDemo: true, isVisible: true },
    { associationId, certificateCode: 'DEMO-JDWA-CERT-002', title: 'Silver Medal Achievement Certificate', athleteName: 'Rahul Verma', issuingOrganisation: 'Odisha State Wushu Association (DEMO)', eventAchievement: 'Odisha State Wushu Championship 2025 — Sanda 60kg', issueDate: new Date('2025-11-16'), borderStyle: 'Silver', isDemo: true, isVisible: true },
    { associationId, certificateCode: 'DEMO-JDWA-CERT-003', title: 'Bronze Medal Achievement Certificate', athleteName: 'Meera Das', issuingOrganisation: 'Jharsuguda District Wushu Association (DEMO)', eventAchievement: 'District Wushu Championship 2025 — Junior Qiangshu', issueDate: new Date('2025-08-19'), borderStyle: 'Bronze', isDemo: true, isVisible: true },
    { associationId, certificateCode: 'DEMO-JDWA-CERT-004', title: 'State Championship Certificate', athleteName: 'Riya Patel', issuingOrganisation: 'Odisha State Wushu Association (DEMO)', eventAchievement: 'Odisha State Wushu Championship 2025 — Senior Nanquan (Gold)', issueDate: new Date('2025-11-16'), borderStyle: 'Champagne', isDemo: true, isVisible: true },
    { associationId, certificateCode: 'DEMO-JDWA-CERT-005', title: 'National Championship Participation Certificate', athleteName: 'Karan Sahu', issuingOrganisation: 'Wushu Association of India (DEMO SAMPLE)', eventAchievement: 'National Wushu Championship 2024 — New Delhi', issueDate: new Date('2024-12-06'), borderStyle: 'Copper', isDemo: true, isVisible: true },
    { associationId, certificateCode: 'DEMO-JDWA-CERT-006', title: 'Best Athlete Recognition Certificate', athleteName: 'Aarav Sharma', issuingOrganisation: 'Jharsuguda District Wushu Association (DEMO)', eventAchievement: 'Annual District Wushu Honours 2025', issueDate: new Date('2025-12-20'), borderStyle: 'Burnished copper', isDemo: true, isVisible: true },
    { associationId, certificateCode: 'DEMO-JDWA-CERT-007', title: 'Training Completion Certificate', athleteName: 'Ishita Patnaik', issuingOrganisation: 'Jharsuguda Martial Arts Academy (DEMO)', eventAchievement: 'Sub-Junior Taolu & Stance Conditioning Camp', issueDate: new Date('2026-11-20'), borderStyle: 'Champagne', isDemo: true, isVisible: true },
    { associationId, certificateCode: 'DEMO-JDWA-CERT-008', title: 'Participation Certificate', athleteName: 'Rohit Kumar', issuingOrganisation: 'Jharsuguda District Wushu Association (DEMO)', eventAchievement: 'Jharsuguda District Sports Festival 2024', issueDate: new Date('2024-09-23'), borderStyle: 'Copper', isDemo: true, isVisible: true }
  ]);

  // 16. Affiliations (4 demo records)
  await Affiliation.insertMany([
    { associationId, organisationName: 'Odisha State Wushu Association', affiliationType: 'State-Level Wushu Affiliation (DEMO)', referenceNumber: 'DEMO-AFF-OSWA-2024-018', affiliationDate: new Date('2024-04-12'), validityPeriod: 'Valid through March 2027 (DEMO)', description: 'Sample state-level affiliation record illustrating district representation, state championship entry, and coaching alignment.', isDemo: true, isVisible: true },
    { associationId, organisationName: 'Wushu Association of India', affiliationType: 'National Technical Alignment (DEMO)', referenceNumber: 'DEMO-AFF-WAI-2024-092', affiliationDate: new Date('2024-05-05'), validityPeriod: 'Annual Renewal Cycle (DEMO)', description: 'Sample national governance record demonstrating alignment with WAI competition rules and athlete eligibility.', isDemo: true, isVisible: true },
    { associationId, organisationName: 'District Sports Association, Jharsuguda', affiliationType: 'District Sports Body Registration (DEMO)', referenceNumber: 'DEMO-AFF-DSA-2023-041', affiliationDate: new Date('2023-08-18'), validityPeriod: 'Valid through August 2028 (DEMO)', description: 'Sample district registration supporting local sports festivals, venue coordination, and youth outreach.', isDemo: true, isVisible: true },
    { associationId, organisationName: 'Recognised State Sports Bodies', affiliationType: 'State Sports Directory Alignment (DEMO)', referenceNumber: 'DEMO-AFF-SSB-2025-007', affiliationDate: new Date('2025-01-10'), validityPeriod: 'Active Demonstration Record', description: 'Sample record illustrating coordination with recognised state sports councils for athlete welfare and tournaments.', isDemo: true, isVisible: true }
  ]);

  // 17. Recognised Sports Bodies (4 records)
  await SportsBody.insertMany([
    { associationId, bodyName: 'International Wushu Federation (IWUF)', verificationBadge: 'Demo Record', governanceRole: 'Global international federation governing Taolu & Sanda competition rules (sample listing — to be confirmed).', governanceNote: 'Sample entry for reference only; does not imply direct district affiliation. Recognition to be confirmed by the association.', officialWebsiteUrl: 'https://www.iwuf.org', isVisible: true },
    { associationId, bodyName: 'Wushu Association of India (WAI)', verificationBadge: 'Demo Record', governanceRole: 'National sports federation for Wushu in India (sample listing — to be confirmed).', governanceNote: 'Sample entry for informational reference on national rules and championship pathways. Recognition to be confirmed by the association.', officialWebsiteUrl: 'https://wushuassociationofindia.com', isVisible: true },
    { associationId, bodyName: 'Indian Olympic Association (IOA) / MYAS', verificationBadge: 'Demo Record', governanceRole: 'National Olympic committee & Ministry of Youth Affairs and Sports framework (sample listing — to be confirmed).', governanceNote: 'Sample entry — recognition claims to be confirmed by the association.', officialWebsiteUrl: 'https://olympic.ind.in', isVisible: true },
    { associationId, bodyName: 'Jharsuguda District Sports Council (Demo Entry)', verificationBadge: 'Demo Record', governanceRole: 'Fictional demonstration entry showing how local district recognition records appear.', governanceNote: 'DEMO DATA ONLY — Placeholder for actual local government or district sports council documentation.', officialWebsiteUrl: '', isVisible: true }
  ]);

  // 18. Sponsors & Partners (6 sample records)
  await SponsorPartner.insertMany([
    { associationId, name: 'JDWA Supporting Sponsor (Sample)', category: 'Supporting Sponsor', icon: 'award', description: 'Illustrative sample sponsor supporting grassroots Wushu training kits and district athlete travel.', showOnSite: true },
    { associationId, name: 'District Sports Development Sponsor (Sample)', category: 'Gold', icon: 'trophy', description: 'Illustrative sample sponsor supporting mat equipment, conditioning workshops, and youth outreach.', showOnSite: true },
    { associationId, name: 'Wushu Championship Event Sponsor (Sample)', category: 'Title', icon: 'medal', description: 'Illustrative sample sponsor supporting annual district Wushu championship medals and officiating.', showOnSite: true },
    { associationId, name: 'Sports Training Institution (Sample)', category: 'Training', icon: 'graduation-cap', description: 'Illustrative sample educational and sports training institution collaborating on youth fitness.', showOnSite: true },
    { associationId, name: 'Community Development Partner (Sample)', category: 'Community Partner', icon: 'handshake', description: 'Illustrative sample community organisation supporting inclusive sports participation in Jharsuguda.', showOnSite: true },
    { associationId, name: 'Youth Sports Organisation (Sample)', category: 'Sports Body', icon: 'users', description: 'Illustrative sample youth sports body assisting with inter-school martial arts demonstrations.', showOnSite: true }
  ]);

  // 19. News Articles (6 articles)
  const articles = await NewsArticle.insertMany([
    {
      associationId,
      category: 'Training',
      displayMonthYear: 'Dec 2026',
      title: 'Inside a Wushu training session',
      shortSummary: 'A closer look at the focus, technique and teamwork behind every practice.',
      fullArticleBody:
        'Every morning at Jharsuguda Martial Arts Academy and Brajrajnagar Wushu Training Centre begins with structured mobility drills, dynamic stretching, and foundational horse-stance conditioning.\n\nCoaches guide junior and senior athletes through Taolu forms—including Changquan, Nanquan, and Jianshu—before transitioning to Sanda pad work, defensive footwork, and controlled ring sparring.',
      coverPhoto: '/images/group-practice.svg',
      coverPhotoAlt: 'Inside a Wushu training session',
      publicationDate: new Date('2026-12-10'),
      authorSourceLabel: 'JDWA Editorial Team',
      publicationStatus: 'Published',
      isVisible: true
    },
    {
      associationId,
      category: 'Association',
      displayMonthYear: 'Nov 2026',
      title: 'Building our Wushu community',
      shortSummary: 'Space for association updates, announcements and community stories.',
      fullArticleBody:
        'The Jharsuguda District Wushu Association brings together students, parents, coaches, and local sports supporters to create an inclusive pathway from grassroots practice to state-level competition.\n\nThrough regular district workshops, school outreach demonstrations, and transparent officiating standards, JDWA continues to expand safe, accessible martial arts training across the district.',
      coverPhoto: '/images/training-hall.svg',
      coverPhotoAlt: 'Building our Wushu community',
      publicationDate: new Date('2026-11-18'),
      authorSourceLabel: 'JDWA Editorial Team',
      publicationStatus: 'Published',
      isVisible: true
    },
    {
      associationId,
      category: 'Achievements',
      displayMonthYear: 'Oct 2026',
      title: 'Celebrating the journey to the podium',
      shortSummary: 'Match results and the athletes behind each achievement.',
      fullArticleBody:
        'Behind every district and state medal lies months of disciplined preparation, early-morning conditioning, and constructive feedback from dedicated coaches.\n\nWe honour all demonstration medalists—including Aarav Sharma, Riya Patel, Aditya Das, Sneha Mishra, and our entire district squad—for representing Jharsuguda with integrity and sportsmanship.',
      coverPhoto: '/images/podium.svg',
      coverPhotoAlt: 'Celebrating the journey to the podium',
      publicationDate: new Date('2026-10-22'),
      authorSourceLabel: 'JDWA Editorial Team',
      publicationStatus: 'Published',
      isVisible: true
    },
    {
      associationId,
      category: 'Championships',
      displayMonthYear: 'Sep 2026',
      title: 'Preparing for State & Zonal Selection Trials (DEMO)',
      shortSummary: 'How district athletes structure their 8-week conditioning, weight management, and bout simulation cycles.',
      fullArticleBody:
        'Ahead of major state and zonal championships, JDWA coaches run structured simulation bouts and Taolu scoring reviews so athletes gain confidence under official tournament timing.',
      coverPhoto: '/images/sanda-sparring.svg',
      coverPhotoAlt: 'Preparing for selection trials',
      publicationDate: new Date('2026-09-14'),
      authorSourceLabel: 'JDWA Technical Panel',
      publicationStatus: 'Published',
      isVisible: true
    },
    {
      associationId,
      category: 'Training',
      displayMonthYear: 'Aug 2026',
      title: 'Youth Pathways: Sub-Junior & Junior Foundations (DEMO)',
      shortSummary: 'Introducing young learners to balance, respect, and safe martial arts movement.',
      fullArticleBody:
        'Our Sub-Junior and Junior training blocks emphasize posture, coordination, flexibility, and mutual respect before introducing advanced weaponry or contact drills.',
      coverPhoto: '/images/taolu-sword.svg',
      coverPhotoAlt: 'Youth pathways training',
      publicationDate: new Date('2026-08-12'),
      authorSourceLabel: 'JDWA Coaching Staff',
      publicationStatus: 'Published',
      isVisible: true
    },
    {
      associationId,
      category: 'Association',
      displayMonthYear: 'Jul 2026',
      title: 'Officiating & Safety Standards Workshop (DEMO)',
      shortSummary: 'Coaches and technical officials review protective equipment protocols and scoring criteria.',
      fullArticleBody:
        'Safety and fair play sit at the heart of every JDWA session. Certified coaches regularly review headgear, chest-guard, and mat-inspection checklists prior to sparring.',
      coverPhoto: '/images/trophy-shelf.svg',
      coverPhotoAlt: 'Officiating and safety workshop',
      publicationDate: new Date('2026-07-08'),
      authorSourceLabel: 'JDWA Safety Committee',
      publicationStatus: 'Published',
      isVisible: true
    }
  ]);

  // 20. Ticker Items (8 messages)
  await TickerItem.insertMany([
    { stripLabel: 'LATEST UPDATES', associationId, tag: 'Championship', message: 'District Wushu Championship — 20 January 2027 at District Stadium Complex, Jharsuguda', clickAction: 'Open event', linkedRecordId: 'evt-jan-20', priority: 'Important', isVisible: true, displayOrder: 1 },
    { stripLabel: 'LATEST UPDATES', associationId, tag: 'Training', message: 'Inside a Wushu training session (Dec 2026) — Morning Mobility, Taolu & Sanda', clickAction: 'Open article', linkedRecordId: String(articles[0]._id), priority: 'Normal', isVisible: true, displayOrder: 2 },
    { stripLabel: 'LATEST UPDATES', associationId, tag: 'Camp', message: 'District Wushu Training Camp — 5 January 2027 at Sarbahal Indoor Sports Hall', clickAction: 'Open event', linkedRecordId: 'evt-jan-05', priority: 'Normal', isVisible: true, displayOrder: 3 },
    { stripLabel: 'LATEST UPDATES', associationId, tag: 'Achievements', message: 'Celebrating the journey to the podium — Aarav Sharma, Riya Patel, Aditya Das & Sneha Mishra', clickAction: 'Open article', linkedRecordId: String(articles[2]._id), priority: 'Normal', isVisible: true, displayOrder: 4 },
    { stripLabel: 'LATEST UPDATES', associationId, tag: 'Selection', message: 'Athlete Selection & Assessment Trials — 25 January 2027 at Jharsuguda District Sports Hall', clickAction: 'Open event', linkedRecordId: 'evt-jan-25', priority: 'Urgent', isVisible: true, displayOrder: 5 },
    { stripLabel: 'LATEST UPDATES', associationId, tag: 'Association', message: 'Building our Wushu community — Grassroots workshops & school outreach across Jharsuguda', clickAction: 'Open article', linkedRecordId: String(articles[1]._id), priority: 'Normal', isVisible: true, displayOrder: 6 },
    { stripLabel: 'LATEST UPDATES', associationId, tag: 'Competition', message: 'Inter-Academy Wushu Competition — 15 January 2027 at Jharsuguda Martial Arts Academy', clickAction: 'Open event', linkedRecordId: 'evt-jan-15', priority: 'Important', isVisible: true, displayOrder: 7 },
    { stripLabel: 'LATEST UPDATES', associationId, tag: 'Training', message: 'Explore affiliated training centres in Sarbahal & Brajrajnagar — Contact a coach today', clickAction: 'Open page', linkedRecordId: '/dojos', priority: 'Normal', isVisible: true, displayOrder: 8 }
  ]);

  // 21. Gallery Photos (6), Videos (4), Photo Albums (9)
  await GalleryPhoto.insertMany([
    { associationId, albumCategory: 'Championships', title: 'District & State Meets', shortSubtitle: 'District meets / State meets', lightboxDescription: 'Sanda and Taolu bouts at the annual Jharsuguda District Wushu Championship.', photograph: '/images/sanda-sparring.svg', altText: 'Sanda athletes competing on tournament platform', displayOrder: 1, isVisible: true },
    { associationId, albumCategory: 'Training', title: 'Weapons & Taolu Forms', shortSubtitle: 'Sanda sessions / Taolu sessions', lightboxDescription: 'Daily Gunshu staff and Jianshu straight sword conditioning sessions.', photograph: '/images/taolu-sword.svg', altText: 'Taolu athlete performing straight sword routine', displayOrder: 2, isVisible: true },
    { associationId, albumCategory: 'Awards', title: 'Athlete Medals & Honours', shortSubtitle: 'Athlete medals / Association honours', lightboxDescription: 'District and state championship medals earned by Jharsuguda Wushu athletes.', photograph: '/images/podium.svg', altText: 'Championship medals and podium display', displayOrder: 3, isVisible: true },
    { associationId, albumCategory: 'Championships', title: 'Podium Moments', shortSubtitle: 'Medalists & team spirit', lightboxDescription: 'Athletes celebrating podium finishes at the state-level championship.', photograph: '/images/podium.svg', altText: 'Athletes standing on a medal podium', displayOrder: 4, isVisible: true },
    { associationId, albumCategory: 'Training', title: 'Morning Drills', shortSubtitle: 'Footwork & stance discipline', lightboxDescription: 'Synchronized morning practice at Sarbahal and Brajrajnagar dojos.', photograph: '/images/group-practice.svg', altText: 'Morning Wushu conditioning squad', displayOrder: 5, isVisible: true },
    { associationId, albumCategory: 'Awards', title: 'Awards Ceremony', shortSubtitle: 'Trophies & district honours', lightboxDescription: 'Honouring outstanding athletes and coaches at the annual awards ceremony.', photograph: '/images/trophy-shelf.svg', altText: 'Annual JDWA trophy shelf', displayOrder: 6, isVisible: true }
  ]);

  await GalleryVideo.insertMany([
    { associationId, title: 'Taolu Forms & Sword Showcase', duration: '02:45', shortSubtitle: 'District selection routine highlights', description: 'Junior and senior Taolu athletes demonstrating Jianshu and Changquan routines.', thumbnail: '/images/taolu-sword.svg', videoUrl: '', isVisible: true },
    { associationId, title: 'Sanda Sparring & Ring Tactics', duration: '03:18', shortSubtitle: 'Combat conditioning & bout recap', description: 'Controlled Sanda sparring drills and takedown defense led by Jharsuguda coaches.', thumbnail: '/images/sanda-sparring.svg', videoUrl: '', isVisible: true },
    { associationId, title: 'Annual Awards & Medalist Tribute', duration: '04:05', shortSubtitle: '2025–2026 honours & podium moments', description: 'Celebrating Jharsuguda district and state championship medalists and coaches.', thumbnail: '/images/podium.svg', videoUrl: '', isVisible: true },
    { associationId, title: 'Gunshu Staff & Conditioning Reel', duration: '02:12', shortSubtitle: 'Weapons agility & stance drills', description: 'Morning Gunshu staff coordination and explosive jump-kick conditioning.', thumbnail: '/images/hero-kick.svg', videoUrl: '', isVisible: true }
  ]);

  await PhotoAlbum.insertMany([
    { associationId, section: 'Achievements', photograph: '/images/podium.svg', title: 'State Championship Podium', description: 'District athletes celebrating medal wins at Kalinga Indoor Stadium.', altText: 'State Championship podium celebration', displayOrder: 1, isVisible: true },
    { associationId, section: 'Achievements', photograph: '/images/sanda-sparring.svg', title: 'Sanda Final Bouts', description: 'Full-contact Sanda bout highlights from district championships.', altText: 'Sanda final bout action', displayOrder: 2, isVisible: true },
    { associationId, section: 'Achievements', photograph: '/images/taolu-sword.svg', title: 'Taolu Weapon Finals', description: 'Precision straight-sword routines in Junior Taolu divisions.', altText: 'Taolu straight sword routine', displayOrder: 3, isVisible: true },
    { associationId, section: 'Recognition', photograph: '/images/training-hall.svg', title: 'Community & Governance Ceremony', description: 'Bringing together coaches, officials, and community supporters.', altText: 'JDWA governance ceremony', displayOrder: 1, isVisible: true },
    { associationId, section: 'Recognition', photograph: '/images/group-practice.svg', title: 'District Training Hall', description: 'Athletes training together under certified guidance.', altText: 'District training hall practice', displayOrder: 2, isVisible: true },
    { associationId, section: 'Recognition', photograph: '/images/trophy-shelf.svg', title: 'Association Trophies', description: 'Recognition and honours displayed at the association hall.', altText: 'JDWA trophy shelf', displayOrder: 3, isVisible: true },
    { associationId, section: 'FAQs', photograph: '/images/group-practice.svg', title: 'Morning Wushu Practice', description: 'Structured warm-up and stance conditioning for beginners and seniors.', altText: 'Morning Wushu practice', displayOrder: 1, isVisible: true },
    { associationId, section: 'FAQs', photograph: '/images/dojo-sarbahal.svg', title: 'Sarbahal Training Centre', description: 'Jharsuguda Martial Arts Academy training floor.', altText: 'Sarbahal training centre', displayOrder: 2, isVisible: true },
    { associationId, section: 'FAQs', photograph: '/images/dojo-brajrajnagar.svg', title: 'Brajrajnagar Training Centre', description: 'Brajrajnagar Wushu Training Centre.', altText: 'Brajrajnagar training centre', displayOrder: 3, isVisible: true }
  ]);

  // 22. FAQs (10 questions)
  await Faq.insertMany([
    { associationId, category: 'Introduction & History', question: 'What is Wushu?', answer: 'Wushu is a Chinese martial art practised through forms and combat disciplines. Taolu focuses on routines; Sanda is a combat sport.', displayOrder: 1, publicationStatus: 'Published', featuredQuestion: true, isVisible: true },
    { associationId, category: 'Introduction & History', question: 'How did Wushu develop as an international sport?', answer: 'Modern Wushu was standardized internationally under the International Wushu Federation (IWUF), uniting traditional Chinese martial arts forms (Taolu) and full-contact sparring (Sanda) into regulated athletic competition.', displayOrder: 2, publicationStatus: 'Published', featuredQuestion: false, isVisible: true },
    { associationId, category: 'Styles & Techniques', question: 'What is the difference between Taolu and Sanda?', answer: 'Taolu consists of choreographed empty-hand and weapon routines judged on precision, power, and rhythm. Sanda is full-contact kickboxing with wrestling takedowns contested on an elevated lei tai platform.', displayOrder: 3, publicationStatus: 'Published', featuredQuestion: false, isVisible: true },
    { associationId, category: 'Styles & Techniques', question: 'Which weapons are taught in Wushu Taolu?', answer: 'Common Taolu weapons include Jianshu (straight sword), Daoshu (broadsword), Gunshu (cudgel/staff), and Qiangshu (spear), introduced progressively as athletes master empty-hand stances.', displayOrder: 4, publicationStatus: 'Published', featuredQuestion: false, isVisible: true },
    { associationId, category: 'Training, Safety & Equipment', question: 'Can beginners start training?', answer: 'Yes. Beginners of all ages are welcome at our affiliated training centres in Jharsuguda and Brajrajnagar, starting with foundational conditioning and basic stances.', displayOrder: 5, publicationStatus: 'Published', featuredQuestion: true, isVisible: true },
    { associationId, category: 'Training, Safety & Equipment', question: 'What do I need for my first class?', answer: 'Wear comfortable athletic clothing, bring a water bottle, and arrive 10 minutes early to meet the coach before warm-up begins.', displayOrder: 6, publicationStatus: 'Published', featuredQuestion: true, isVisible: true },
    { associationId, category: 'Training, Safety & Equipment', question: 'What protective gear is required for Sanda sparring?', answer: 'Sanda athletes wear certified headgear, mouthguard, chest protector, boxing gloves, groin guard, and shin guards during supervised contact drills and bouts.', displayOrder: 7, publicationStatus: 'Published', featuredQuestion: false, isVisible: true },
    { associationId, category: 'Competitions & Rules', question: 'How can I enter a competition?', answer: 'Athletes register through their affiliated dojo coach ahead of district selection trials. Check the Competition Calendar on the News page for upcoming dates.', displayOrder: 8, publicationStatus: 'Published', featuredQuestion: true, isVisible: true },
    { associationId, category: 'Competitions & Rules', question: 'How are competition age categories determined?', answer: 'Competition age categories (Sub-Junior, Junior, and Senior) are determined from the athlete’s date of birth using the official 1 January annual reference date and association category rules.', displayOrder: 9, publicationStatus: 'Published', featuredQuestion: false, isVisible: true },
    { associationId, category: 'Achievements', question: 'How are student achievements and medals recorded?', answer: 'District, state, zonal, and national podium finishes are logged in the association’s achievement records and linked to each athlete’s profile.', displayOrder: 10, publicationStatus: 'Published', featuredQuestion: false, isVisible: true }
  ]);

  // 23. Wushu Quiz (9 questions, 3 per level, answers A-D)
  await QuizQuestion.insertMany([
    { associationId, difficulty: 'Beginner', question: 'What are the two main competitive disciplines of modern Wushu?', optionA: 'Taolu and Sanda', optionB: 'Kata and Kumite', optionC: 'Poomsae and Kyorugi', optionD: 'Grappling and Judo', correctAnswer: 'A', explanation: 'Modern Wushu consists of Taolu (choreographed forms) and Sanda (full-contact sparring).', isVisible: true },
    { associationId, difficulty: 'Beginner', question: 'What is the elevated competition platform used in Sanda called?', optionA: 'Tatami', optionB: 'Lei Tai', optionC: 'Dojang', optionD: 'Ring Mat', correctAnswer: 'B', explanation: 'Sanda bouts are contested on an elevated platform known as the Lei Tai.', isVisible: true },
    { associationId, difficulty: 'Beginner', question: 'Which international federation governs Wushu worldwide?', optionA: 'IWUF', optionB: 'FIFA', optionC: 'BWF', optionD: 'ITF', correctAnswer: 'A', explanation: 'The International Wushu Federation (IWUF) is the global governing body for Wushu.', isVisible: true },

    { associationId, difficulty: 'Intermediate', question: 'In Wushu Taolu, what weapon is known as "Jianshu"?', optionA: 'Broadsword', optionB: 'Straight Sword', optionC: 'Cudgel / Staff', optionD: 'Spear', correctAnswer: 'B', explanation: 'Jianshu is the double-edged straight sword routine in Taolu.', isVisible: true },
    { associationId, difficulty: 'Intermediate', question: 'Which Wushu weapon is a long flexible staff used for spinning and striking?', optionA: 'Daoshu', optionB: 'Gunshu', optionC: 'Nanquan', optionD: 'Taijijian', correctAnswer: 'B', explanation: 'Gunshu refers to the cudgel/staff routine.', isVisible: true },
    { associationId, difficulty: 'Intermediate', question: 'In Sanda, how can an athlete score points?', optionA: 'Clean punches, kicks, and takedowns', optionB: 'Only kicks above the waist', optionC: 'Submissions on the mat', optionD: 'Holding the opponent for 10 seconds', correctAnswer: 'A', explanation: 'Sanda awards points for clean punches, kicks, and successful wrestling takedowns.', isVisible: true },

    { associationId, difficulty: 'Advanced', question: 'Which Taolu style emphasizes southern fist power, low stances, and vocalization?', optionA: 'Changquan', optionB: 'Nanquan', optionC: 'Taijiquan', optionD: 'Bagua', correctAnswer: 'B', explanation: 'Nanquan (Southern Fist) is known for strong low stances and explosive hand techniques.', isVisible: true },
    { associationId, difficulty: 'Advanced', question: 'What is the standard annual reference date used by JDWA to calculate student age categories?', optionA: '1 April', optionB: '1 January', optionC: '1 July', optionD: 'Tournament Day', correctAnswer: 'B', explanation: 'Student age is calculated from Date of Birth using 1 January of the relevant year.', isVisible: true },
    { associationId, difficulty: 'Advanced', question: 'What happens in Sanda if a fighter steps or is thrown off the Lei Tai twice in one round?', optionA: 'Warning only', optionB: 'Opponent wins the round', optionC: 'Match restarts', optionD: 'Extra time', correctAnswer: 'B', explanation: 'Forcing an opponent off the Lei Tai platform twice in a round wins the round under standard Sanda rules.', isVisible: true }
  ]);

  await markSeededRecordsAsDemo(associationId);

  return { associationId, skippedContent: false };
}
