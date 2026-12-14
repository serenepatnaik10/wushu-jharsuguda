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
  TrainingSession,
} from '../models/ContentCollections.js';
import {
  AboutConfig,
  ContactInfo,
  EnquiryFormConfig,
  FaqConfig,
  HeroConfig,
  HomePreviewRules,
  MapConfig,
  MedalStatsConfig,
  PartnersSummary,
  SeoConfig,
  TrainingHubConfig,
} from '../models/ContentSingletons.js';
import PlatformSettings from '../models/PlatformSettings.js';
import Role from '../models/Role.js';
import User from '../models/User.js';
import { FIXED_EVENTS } from './data/fixedEvents.js';
import {
  ABOUT_CONFIG,
  CONTACT_INFO,
  ENQUIRY_FORM_CONFIG,
  FAQ_CONFIG,
  HERO_CONFIG,
  HOME_PREVIEW_RULES,
  MAP_CONFIG,
  MEDAL_STATS_CONFIG,
  PARTNERS_SUMMARY,
  SEO_CONFIG,
  TRAINING_HUB_CONFIG,
} from './data/singletons.js';
import { DOJOS, buildSessions } from './data/dojosData.js';
import { COACHES, MEMBERS } from './data/peopleData.js';
import { buildAthletes } from './data/athletesData.js';
import { CHAMPIONSHIPS } from './data/championshipsData.js';
import { buildMedalRecords } from './data/medalRecordsData.js';
import { buildAchievementProfiles } from './data/achievementProfilesData.js';
import { AWARDS } from './data/awardsData.js';
import { CERTIFICATES } from './data/certificatesData.js';
import { AFFILIATIONS, SPONSOR_PARTNERS, SPORTS_BODIES } from './data/affiliationsData.js';
import { NEWS_ARTICLES } from './data/newsArticlesData.js';
import { buildTickerItems } from './data/tickerData.js';
import { GALLERY_PHOTOS, GALLERY_VIDEOS } from './data/galleryMediaData.js';
import { PHOTO_ALBUMS } from './data/photoAlbumsData.js';
import { FAQS } from './data/faqsData.js';
import { QUIZ_QUESTIONS } from './data/quizData.js';

export const MIN_DEMO_SEED_PASSWORD_LENGTH = 12;

/**
 * Demo seeding creates shared-password starter accounts, so it is only
 * allowed outside production and only with an explicit strong password
 * from the environment. There is deliberately no hardcoded fallback.
 */
export function validateDemoSeedEnvironment(environment = process.env) {
  if (environment.NODE_ENV === 'production') {
    throw new Error('Demo seeding is refused when NODE_ENV=production. Create the real initial Platform Admin with: npm run create-admin');
  }
  const password = environment.SEED_DEMO_PASSWORD || '';
  if (password.length < MIN_DEMO_SEED_PASSWORD_LENGTH) {
    throw new Error(`SEED_DEMO_PASSWORD is required and must be at least ${MIN_DEMO_SEED_PASSWORD_LENGTH} characters long. ` + 'Set it in server/.env (this variable is never given a default value).');
  }
  return password;
}

const DEMO_STARTER_EMAILS = ['platform@jharsugudawushu.org', 'secretary@jharsugudawushu.org', 'coach@jharsugudawushu.org', 'media@jharsugudawushu.org', 'helper@jharsugudawushu.org'];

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
        governanceNote: 'Sample entry — recognition to be confirmed by the association.',
      },
    }),
    SportsBody.updateMany(
      { associationId, bodyName: 'Wushu Association of India (WAI)' },
      { $set: { governanceRole: 'National sports federation for Wushu in India (sample listing — to be confirmed).' } },
    ),
    SportsBody.updateMany(
      { associationId, bodyName: 'Indian Olympic Association (IOA) / MYAS' },
      { $set: { governanceRole: 'National Olympic committee & Ministry of Youth Affairs and Sports framework (sample listing — to be confirmed).' } },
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
    SeoConfig.updateMany(filter, update),
    FaqConfig.updateMany(filter, update),
    Association.updateOne({ _id: associationId }, update),
    User.updateMany({ email: { $in: DEMO_STARTER_EMAILS } }, update),
  ]);
}

export async function seedAssociationData({ demoPassword } = {}) {
  const resolvedDemoPassword = validateDemoSeedEnvironment({
    NODE_ENV: process.env.NODE_ENV,
    SEED_DEMO_PASSWORD: demoPassword ?? process.env.SEED_DEMO_PASSWORD,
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
        isActive: true,
      },
    },
    { new: true, upsert: true },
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
          senior: { min: 18, max: 40 },
        },
        sessionInactivityMinutes: 60,
        auditRetentionDays: 365,
        defaultTheme: 'dark',
        showEventsCalendarPublic: true,
        siteBrandName: 'JDWA',
        siteFullName: 'Jharsuguda District Wushu Association',
      },
    },
    { upsert: true },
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
          permissions: r.permissions,
        },
      },
      { new: true, upsert: true },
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
    { name: 'Office Helper', email: 'helper@jharsugudawushu.org', role: 'Office Helper', assoc: associationId },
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
          isActive: true,
        },
      },
      { upsert: true },
    );
  }

  // Fixed public calendar events (sample records stored in the database)
  for (const event of FIXED_EVENTS) {
    await FixedEvent.findOneAndUpdate({ associationId, eventKey: event.eventKey }, { $set: { ...event, associationId, isDemo: true } }, { upsert: true, new: true });
  }
  await markSeededRecordsAsDemo(associationId);

  // Skip content re-seeding if HeroConfig already exists for this association
  const existingHero = await HeroConfig.findOne({ associationId }).lean();
  if (existingHero) {
    return { associationId, skippedContent: true };
  }

  // 5. Singleton CMS blocks
  await HeroConfig.create({ associationId, ...HERO_CONFIG });
  await HomePreviewRules.create({ associationId, ...HOME_PREVIEW_RULES });
  await AboutConfig.create({ associationId, ...ABOUT_CONFIG });
  await TrainingHubConfig.create({ associationId, ...TRAINING_HUB_CONFIG });
  await MedalStatsConfig.create({ associationId, ...MEDAL_STATS_CONFIG });
  await PartnersSummary.create({ associationId, ...PARTNERS_SUMMARY });
  await ContactInfo.create({ associationId, ...CONTACT_INFO });
  await MapConfig.create({ associationId, ...MAP_CONFIG });
  await EnquiryFormConfig.create({ associationId, ...ENQUIRY_FORM_CONFIG });
  await SeoConfig.create({ associationId, ...SEO_CONFIG });
  await FaqConfig.create({ associationId, ...FAQ_CONFIG });

  // 6. Dojos (2 listed centres)
  const dojos = await Dojo.insertMany(DOJOS.map((record) => ({ associationId, ...record })));

  // 7. Training Sessions (5 sessions: 3 upcoming, 2 completed)
  await TrainingSession.insertMany(buildSessions({ associationId, dojos }));

  // 8. Members (7 members)
  await Member.insertMany(MEMBERS.map((record) => ({ associationId, ...record })));

  // 9. Coaches (4 coaches)
  await Coach.insertMany(COACHES.map((record) => ({ associationId, ...record })));

  // 10. Registered Athletes (13 athletes; Vikram Mahato intentionally missing DOB -> Needs Updating)
  const athletes = await Athlete.insertMany(buildAthletes({ associationId, dojos }));
  const athByName = Object.fromEntries(athletes.map((a) => [a.fullName, a]));

  // 11. Championships (5 championships: 2 Conducted, 3 Participated)
  const championships = await Championship.insertMany(CHAMPIONSHIPS.map((record) => ({ associationId, ...record })));
  const chByName = Object.fromEntries(championships.map((c) => [c.name, c]));

  // 12. Medal Records (Exact 8 Gold, 7 Silver, 7 Bronze = 22 Medals across 5 Championships)
  await MedalRecord.insertMany(buildMedalRecords({ associationId, athByName, chByName }));

  // 13. Achievement Profiles (12 profiles linked to Athlete records)
  await AchievementProfile.insertMany(buildAchievementProfiles({ associationId, athByName }));

  // 14. Awards (7 awards)
  await Award.insertMany(AWARDS.map((record) => ({ associationId, ...record })));

  // 15. Certificates (8 demo certificates)
  await Certificate.insertMany(CERTIFICATES.map((record) => ({ associationId, ...record })));

  // 16. Affiliations (4 demo records)
  await Affiliation.insertMany(AFFILIATIONS.map((record) => ({ associationId, ...record })));

  // 17. Recognised Sports Bodies (4 records)
  await SportsBody.insertMany(SPORTS_BODIES.map((record) => ({ associationId, ...record })));

  // 18. Sponsors & Partners (6 sample records)
  await SponsorPartner.insertMany(SPONSOR_PARTNERS.map((record) => ({ associationId, ...record })));

  // 19. News Articles (6 articles)
  const articles = await NewsArticle.insertMany(NEWS_ARTICLES.map((record) => ({ associationId, ...record })));

  // 20. Ticker Items (8 messages)
  await TickerItem.insertMany(buildTickerItems({ associationId, articles }));

  // 21. Gallery Photos (6), Videos (4), Photo Albums (9)
  await GalleryPhoto.insertMany(GALLERY_PHOTOS.map((record) => ({ associationId, ...record })));
  await GalleryVideo.insertMany(GALLERY_VIDEOS.map((record) => ({ associationId, ...record })));
  await PhotoAlbum.insertMany(PHOTO_ALBUMS.map((record) => ({ associationId, ...record })));

  // 22. FAQs (10 questions)
  await Faq.insertMany(FAQS.map((record) => ({ associationId, ...record })));

  // 23. Wushu Quiz (9 questions, 3 per level, answers A-D)
  await QuizQuestion.insertMany(QUIZ_QUESTIONS.map((record) => ({ associationId, ...record })));

  await markSeededRecordsAsDemo(associationId);

  return { associationId, skippedContent: false };
}
