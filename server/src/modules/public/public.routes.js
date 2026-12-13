import { Router } from 'express';
import { env } from '../../config/env.js';
import Association from '../../models/Association.js';
import PlatformSettings from '../../models/PlatformSettings.js';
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
} from '../../models/ContentSingletons.js';
import {
  AchievementProfile,
  Affiliation,
  Athlete,
  Award,
  Certificate,
  Championship,
  Coach,
  Dojo,
  EnquirySubmission,
  Faq,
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
} from '../../models/ContentCollections.js';
import { recordAudit } from '../../services/audit.service.js';
import { sendEmail } from '../../services/email.service.js';
import {
  calcAgeAsOfJan1,
  classifyAgeCategory,
  computeAthletePublicSummary,
  DEFAULT_AGE_RULES
} from '../../shared/ageCategory.js';
import { AppError, asyncHandler } from '../../shared/errors.js';
import { publicEnquiryRateLimiter } from '../../shared/rateLimit.js';
import { enquirySubmissionSchema } from '../../shared/validators.js';

const router = Router();

async function resolvePublicContext(req) {
  const slug = String(req.query.association || env.defaultAssociationSlug).toLowerCase();
  const assoc = await Association.findOne({ slug, isActive: true }).lean();
  if (!assoc) throw new AppError(404, 'Association site not found.');

  const settings = await PlatformSettings.findOne({ associationId: assoc._id }).lean();
  const ageRules = settings?.ageCategoryRules || DEFAULT_AGE_RULES;
  return { assoc, settings, ageRules };
}

function computeStatsFromRecords(championships, medalRecords) {
  let gold = 0;
  let silver = 0;
  let bronze = 0;
  for (const m of medalRecords) {
    if (m.medal === 'Gold') gold += 1;
    else if (m.medal === 'Silver') silver += 1;
    else if (m.medal === 'Bronze') bronze += 1;
  }
  const conducted = championships.filter((c) => c.associationRole === 'Conducted').length;
  const participated = championships.length;
  return {
    conducted,
    participated,
    gold,
    silver,
    bronze,
    totalMedals: gold + silver + bronze
  };
}

// Fixed read-only public Competition Calendar items (per PRD Non-goals & Section 9 #2)
const FIXED_PUBLIC_EVENTS = [
  {
    id: 'evt-jan-05',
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
    details: ['Open to Sub-Junior, Junior, and Senior athletes', 'Stance endurance & flexibility clinic', 'Sanda ring footwork & pad work']
  },
  {
    id: 'evt-jan-10',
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
    details: ['Morning mobility & warm-up', 'Taolu weapon form checkpoints', 'Controlled Sanda sparring rounds']
  },
  {
    id: 'evt-jan-15',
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
    details: ['Taolu bare-hand & staff divisions', 'Sanda weight-category exhibition bouts', 'Official scoring practice for junior athletes']
  },
  {
    id: 'evt-jan-20',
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
    details: ['08:00 AM — Weigh-in & athlete verification', '10:00 AM — Opening ceremony & Taolu events', '02:00 PM — Sanda finals & medal presentation']
  },
  {
    id: 'evt-jan-25',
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
    details: ['Physical conditioning & agility benchmarks', 'Taolu routine scoring evaluation', 'Sanda tactical sparring assessment']
  },
  {
    id: 'evt-nov-20',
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
    details: ['42 athletes participated across 2 centres', 'Standardized pre-championship warm-up and safety protocols']
  }
];

router.get(
  '/site',
  asyncHandler(async (req, res) => {
    const { assoc, settings, ageRules } = await resolvePublicContext(req);
    const associationId = assoc._id;

    const [
      hero,
      homeRules,
      ticker,
      about,
      news,
      dojos,
      championships,
      medals,
      awards,
      faqs,
      sponsors,
      contact,
      mapConfig,
      enquiryConfig
    ] = await Promise.all([
      HeroConfig.findOne({ associationId }).lean(),
      HomePreviewRules.findOne({ associationId }).lean(),
      TickerItem.find({
        associationId,
        isVisible: true,
        $and: [
          { $or: [{ startDate: null }, { startDate: { $exists: false } }, { startDate: { $lte: new Date() } }] },
          { $or: [{ endDate: null }, { endDate: { $exists: false } }, { endDate: { $gte: new Date() } }] }
        ]
      })
        .sort({ displayOrder: 1 })
        .lean(),
      AboutConfig.findOne({ associationId }).lean(),
      NewsArticle.find({ associationId, isVisible: true, publicationStatus: 'Published' })
        .sort({ publicationDate: -1 })
        .lean(),
      Dojo.find({ associationId, isVisible: true, publicationStatus: 'Published' })
        .sort({ centreTag: 1 })
        .lean(),
      Championship.find({ associationId, isVisible: true }).lean(),
      MedalRecord.find({ associationId, isVisible: true }).lean(),
      Award.find({ associationId, isVisible: true }).sort({ yearReceived: -1 }).lean(),
      Faq.find({ associationId, isVisible: true, publicationStatus: 'Published' })
        .sort({ displayOrder: 1 })
        .lean(),
      SponsorPartner.find({ associationId, showOnSite: true }).lean(),
      ContactInfo.findOne({ associationId }).lean(),
      MapConfig.findOne({ associationId }).lean(),
      EnquiryFormConfig.findOne({ associationId }).lean()
    ]);

    const athletesCount = await Athlete.countDocuments({ associationId, isVisible: true });
    const stats = computeStatsFromRecords(championships, medals);

    res.json({
      association: {
        name: assoc.name,
        shortCode: assoc.shortCode,
        district: assoc.district,
        state: assoc.state
      },
      settings: {
        defaultTheme: settings?.defaultTheme || 'dark',
        showEventsCalendarPublic: settings?.showEventsCalendarPublic ?? true,
        siteBrandName: settings?.siteBrandName || assoc.shortCode,
        siteFullName: settings?.siteFullName || assoc.name,
        ageCategoryRules: ageRules
      },
      hero,
      homeRules,
      ticker,
      about,
      latestNews: news.slice(0, homeRules?.latestNewsCardsShown || 3),
      featuredFaqs: faqs.slice(0, homeRules?.faqsShownInAccordion || 4),
      awardsSummary: awards.slice(0, homeRules?.awardsNamedInSummary || 3),
      dojosPreview: dojos,
      stats: { ...stats, dojosCount: dojos.length, athletesCount, awardsCount: awards.length },
      sponsors,
      contact,
      mapConfig,
      enquiryConfig: enquiryConfig
        ? {
            formHeading: enquiryConfig.formHeading,
            fullNameEnabled: enquiryConfig.fullNameEnabled,
            emailEnabled: enquiryConfig.emailEnabled,
            phoneEnabled: enquiryConfig.phoneEnabled,
            enquiryTypeOptions: enquiryConfig.enquiryTypeOptions,
            messageEnabled: enquiryConfig.messageEnabled,
            consentNote: enquiryConfig.consentNote,
            submitButtonLabel: enquiryConfig.submitButtonLabel,
            successMessage: enquiryConfig.successMessage
          }
        : null,
      fixedEvents: FIXED_PUBLIC_EVENTS
    });
  })
);

router.get(
  '/about',
  asyncHandler(async (req, res) => {
    const { assoc, ageRules } = await resolvePublicContext(req);
    const associationId = assoc._id;

    const [about, members, coaches, athletes] = await Promise.all([
      AboutConfig.findOne({ associationId }).lean(),
      Member.find({ associationId, isVisible: true }).sort({ displayOrder: 1 }).lean(),
      Coach.find({ associationId, isVisible: true }).sort({ displayOrder: 1 }).lean(),
      // Strictly project only non-sensitive fields; compute category & enforce minor photo consent.
      Athlete.find({ associationId, isVisible: true })
        .select('fullName dateOfBirth centreName primaryDiscipline athletePhoto athletePhotoAlt publishConsent')
        .sort({ fullName: 1 })
        .lean()
    ]);

    const safeAthletes = athletes.map((a) => computeAthletePublicSummary(a, ageRules));

    res.json({
      about,
      members,
      coaches,
      athletes: safeAthletes,
      ageReferenceYear: ageRules.refYear
    });
  })
);

router.get(
  '/dojos',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const associationId = assoc._id;

    const [dojos, sessions, trainingHub, athletesCount] = await Promise.all([
      Dojo.find({ associationId, isVisible: true, publicationStatus: 'Published' }).sort({ centreTag: 1 }).lean(),
      TrainingSession.find({ associationId, isVisible: true }).sort({ sessionDate: 1 }).lean(),
      TrainingHubConfig.findOne({ associationId }).lean(),
      Athlete.countDocuments({ associationId, isVisible: true })
    ]);

    res.json({
      dojos,
      sessions,
      trainingHub,
      computedSummary: {
        centresCount: dojos.length,
        registeredTraineesCount: athletesCount,
        upcomingSessionsCount: sessions.filter((s) => s.status === 'Upcoming').length,
        completedSessionsCount: sessions.filter((s) => s.status === 'Completed').length
      }
    });
  })
);

router.get(
  '/achievements',
  asyncHandler(async (req, res) => {
    const { assoc, ageRules } = await resolvePublicContext(req);
    const associationId = assoc._id;

    const [
      profiles,
      medals,
      championships,
      awards,
      medalStatsConfig,
      certificates,
      affiliations,
      sportsBodies,
      partnersSummary,
      albums
    ] = await Promise.all([
      AchievementProfile.find({ associationId, isVisible: true })
        .populate('athleteId', 'fullName dateOfBirth centreName primaryDiscipline athletePhoto athletePhotoAlt publishConsent')
        .lean(),
      MedalRecord.find({ associationId, isVisible: true })
        .populate('athleteId', 'fullName')
        .populate('championshipId', 'name')
        .sort({ year: -1 })
        .lean(),
      Championship.find({ associationId, isVisible: true }).lean(),
      Award.find({ associationId, isVisible: true }).sort({ yearReceived: -1 }).lean(),
      MedalStatsConfig.findOne({ associationId }).lean(),
      Certificate.find({ associationId, isVisible: true }).sort({ issueDate: -1 }).lean(),
      Affiliation.find({ associationId, isVisible: true }).sort({ affiliationDate: -1 }).lean(),
      SportsBody.find({ associationId, isVisible: true }).lean(),
      PartnersSummary.findOne({ associationId }).lean(),
      PhotoAlbum.find({ associationId, isVisible: true, section: { $in: ['Achievements', 'Recognition'] } })
        .sort({ displayOrder: 1 })
        .lean()
    ]);

    const medalsByAthlete = new Map();
    const resultsByChampionship = new Map();

    for (const m of medals) {
      const athId = String(m.athleteId?._id || m.athleteId || '');
      const champId = String(m.championshipId?._id || m.championshipId || '');
      const champName = m.championshipId?.name || '';
      const athName = m.athleteId?.fullName || '';

      if (athId) {
        if (!medalsByAthlete.has(athId)) medalsByAthlete.set(athId, []);
        medalsByAthlete.get(athId).push({
          id: String(m._id),
          championshipId: champId,
          championshipName: champName,
          year: m.year,
          event: m.event,
          achievementDate: m.achievementDate,
          medal: m.medal
        });
      }
      if (champId) {
        if (!resultsByChampionship.has(champId)) resultsByChampionship.set(champId, []);
        resultsByChampionship.get(champId).push(`${athName} (${m.medal} - ${m.event})`);
      }
    }

    const athleteProfiles = profiles
      .filter((p) => p.athleteId && typeof p.athleteId === 'object')
      .map((p) => {
        const ath = p.athleteId;
        const safeAth = computeAthletePublicSummary(ath, ageRules);
        const history = medalsByAthlete.get(safeAth.id) || [];
        const counts = history.reduce(
          (acc, h) => {
            if (h.medal === 'Gold') acc.gold += 1;
            else if (h.medal === 'Silver') acc.silver += 1;
            else if (h.medal === 'Bronze') acc.bronze += 1;
            return acc;
          },
          { gold: 0, silver: 0, bronze: 0 }
        );
        return {
          id: String(p._id),
          athleteId: safeAth.id,
          name: safeAth.fullName,
          discipline: safeAth.primaryDiscipline,
          category: safeAth.computedCategory,
          centreName: safeAth.centreName,
          photo: safeAth.athletePhoto,
          photoAlt: safeAth.athletePhotoAlt,
          primaryMedalTier: p.primaryMedalTier,
          activeAchievementYears: p.activeAchievementYears,
          achievementStory: p.achievementStory,
          awardsReceived: p.awardsReceived || [],
          additionalPhotos: safeAth.publishConsent ? (p.additionalPhotos || []) : [],
          certificateProofImage: p.certificateProofImage,
          relatedMediaLink: p.relatedMediaLink,
          medalCounts: { ...counts, total: counts.gold + counts.silver + counts.bronze },
          championshipHistory: history
        };
      });

    const enrichedChampionships = championships.map((c) => ({
      ...c,
      participatingResults: resultsByChampionship.get(String(c._id)) || []
    }));

    const stats = computeStatsFromRecords(championships, medals);

    res.json({
      stats,
      medalStatsConfig,
      athleteProfiles,
      championships: enrichedChampionships,
      awards,
      certificates,
      affiliations,
      sportsBodies,
      partnersSummary,
      albums
    });
  })
);

router.get(
  '/news',
  asyncHandler(async (req, res) => {
    const { assoc, settings } = await resolvePublicContext(req);
    const associationId = assoc._id;
    const articles = await NewsArticle.find({
      associationId,
      isVisible: true,
      publicationStatus: 'Published'
    })
      .sort({ publicationDate: -1 })
      .lean();

    res.json({
      articles,
      showEventsCalendarPublic: settings?.showEventsCalendarPublic ?? true,
      fixedEvents: FIXED_PUBLIC_EVENTS
    });
  })
);

router.get(
  '/news/:id',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const article = await NewsArticle.findOne({
      _id: req.params.id,
      associationId: assoc._id,
      isVisible: true,
      publicationStatus: 'Published'
    }).lean();
    if (!article) throw new AppError(404, 'Article not found.');
    res.json({ article });
  })
);

router.get(
  '/gallery',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const associationId = assoc._id;
    const [photos, videos, albums] = await Promise.all([
      GalleryPhoto.find({ associationId, isVisible: true }).sort({ displayOrder: 1 }).lean(),
      GalleryVideo.find({ associationId, isVisible: true }).lean(),
      PhotoAlbum.find({ associationId, isVisible: true }).sort({ section: 1, displayOrder: 1 }).lean()
    ]);
    res.json({ photos, videos, albums });
  })
);

router.get(
  '/faqs',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const associationId = assoc._id;
    const [faqs, albums] = await Promise.all([
      Faq.find({ associationId, isVisible: true, publicationStatus: 'Published' })
        .sort({ displayOrder: 1 })
        .lean(),
      PhotoAlbum.find({ associationId, isVisible: true, section: 'FAQs' }).sort({ displayOrder: 1 }).lean()
    ]);
    res.json({ faqs, albums });
  })
);

router.get(
  '/quiz',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const questions = await QuizQuestion.find({ associationId: assoc._id, isVisible: true })
      .sort({ difficulty: 1, createdAt: 1 })
      .lean();
    res.json({ questions });
  })
);

router.get(
  '/contact',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const associationId = assoc._id;
    const [contact, mapConfig, enquiryConfig] = await Promise.all([
      ContactInfo.findOne({ associationId }).lean(),
      MapConfig.findOne({ associationId }).lean(),
      EnquiryFormConfig.findOne({ associationId }).lean()
    ]);
    res.json({
      contact,
      mapConfig,
      enquiryConfig: enquiryConfig
        ? {
            formHeading: enquiryConfig.formHeading,
            fullNameEnabled: enquiryConfig.fullNameEnabled,
            emailEnabled: enquiryConfig.emailEnabled,
            phoneEnabled: enquiryConfig.phoneEnabled,
            enquiryTypeOptions: enquiryConfig.enquiryTypeOptions,
            messageEnabled: enquiryConfig.messageEnabled,
            consentNote: enquiryConfig.consentNote,
            submitButtonLabel: enquiryConfig.submitButtonLabel,
            successMessage: enquiryConfig.successMessage
          }
        : null
    });
  })
);

router.post(
  '/enquiries',
  publicEnquiryRateLimiter,
  asyncHandler(async (req, res) => {
    const parsed = enquirySubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Please check your enquiry details.');
    }

    const { assoc } = await resolvePublicContext(req);
    const formConfig = await EnquiryFormConfig.findOne({ associationId: assoc._id }).lean();

    // Enforce the admin-configured form fields (EnquiryFormConfig toggles).
    const d = parsed.data;
    if (formConfig?.fullNameEnabled !== false && d.fullName.trim().length < 2) {
      throw new AppError(400, 'Full name must be at least 2 characters.');
    }
    if (formConfig?.emailEnabled !== false && !d.email.trim()) {
      throw new AppError(400, 'Valid email address is required.');
    }
    if (formConfig?.messageEnabled !== false && d.message.trim().length < 10) {
      throw new AppError(400, 'Message must be at least 10 characters.');
    }
    if (d.enquiryType.trim().length < 2) {
      throw new AppError(400, 'Please select an enquiry type.');
    }
    const typeOptions = formConfig?.enquiryTypeOptions || [];
    if (typeOptions.length && !typeOptions.includes(d.enquiryType)) {
      throw new AppError(400, 'Please select a valid enquiry type.');
    }

    const submission = await EnquirySubmission.create({
      associationId: assoc._id,
      ...parsed.data
    });

    const recipient = formConfig?.recipientEmail || 'contact@jharsugudawushu.org';
    try {
      await sendEmail({
        to: recipient,
        subject: `[${assoc.shortCode}] New Website Enquiry: ${parsed.data.enquiryType}`,
        text: `From: ${parsed.data.fullName} (${parsed.data.email}, ${parsed.data.phone || 'N/A'})\nType: ${parsed.data.enquiryType}\n\n${parsed.data.message}`
      });
    } catch (mailErr) {
      console.error('Enquiry notification email error:', mailErr.message);
    }

    await recordAudit({
      associationId: assoc._id,
      user: { name: parsed.data.fullName, roleName: 'Visitor' },
      action: 'enquiry.submit',
      resourceType: 'messages',
      resourceId: String(submission._id),
      req,
      result: 'success',
      after: { enquiryType: parsed.data.enquiryType }
    });

    res.status(201).json({
      ok: true,
      id: String(submission._id),
      message: formConfig?.successMessage || 'Thank you — your enquiry has been recorded.'
    });
  })
);

export default router;
