import { Router } from 'express';
import { asyncHandler } from '../../shared/errors.js';
import { AboutConfig, ContactInfo, EnquiryFormConfig, HeroConfig, HomePreviewRules, MapConfig, SeoConfig } from '../../models/ContentSingletons.js';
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
} from '../../models/ContentCollections.js';
import { resolvePublicContext, computeStatsFromRecords, loadFixedEvents } from './publicContext.js';
import { associationHasDemoContent } from '../../shared/accessGuards.js';

const router = Router();

const DEMO_CHECK_MODELS = [
  TickerItem,
  Member,
  Coach,
  Athlete,
  Dojo,
  TrainingSession,
  AchievementProfile,
  Championship,
  MedalRecord,
  Award,
  Certificate,
  Affiliation,
  SportsBody,
  SponsorPartner,
  NewsArticle,
  GalleryPhoto,
  GalleryVideo,
  PhotoAlbum,
  Faq,
  QuizQuestion,
  FixedEvent,
];

router.get(
  '/site',
  asyncHandler(async (req, res) => {
    const { assoc, settings, ageRules } = await resolvePublicContext(req);
    const associationId = assoc._id;

    const [hero, homeRules, ticker, about, news, dojos, championships, medals, awards, faqs, sponsors, contact, mapConfig, enquiryConfig, seo] = await Promise.all([
      HeroConfig.findOne({ associationId }).lean(),
      HomePreviewRules.findOne({ associationId }).lean(),
      TickerItem.find({
        associationId,
        isVisible: true,
        $and: [
          { $or: [{ startDate: null }, { startDate: { $exists: false } }, { startDate: { $lte: new Date() } }] },
          { $or: [{ endDate: null }, { endDate: { $exists: false } }, { endDate: { $gte: new Date() } }] },
        ],
      })
        .sort({ displayOrder: 1 })
        .lean(),
      AboutConfig.findOne({ associationId }).lean(),
      NewsArticle.find({ associationId, isVisible: true, publicationStatus: 'Published' }).sort({ publicationDate: -1 }).lean(),
      Dojo.find({ associationId, isVisible: true, publicationStatus: 'Published' }).sort({ centreTag: 1 }).lean(),
      Championship.find({ associationId, isVisible: true }).lean(),
      MedalRecord.find({ associationId, isVisible: true }).lean(),
      Award.find({ associationId, isVisible: true }).sort({ yearReceived: -1 }).lean(),
      Faq.find({ associationId, isVisible: true, publicationStatus: 'Published' }).sort({ displayOrder: 1 }).lean(),
      SponsorPartner.find({ associationId, showOnSite: true }).lean(),
      ContactInfo.findOne({ associationId }).lean(),
      MapConfig.findOne({ associationId }).lean(),
      EnquiryFormConfig.findOne({ associationId }).lean(),
      SeoConfig.findOne({ associationId }).select('-associationId -__v').lean(),
    ]);

    const athletesCount = await Athlete.countDocuments({ associationId, isVisible: true });
    const stats = computeStatsFromRecords(championships, medals);
    const [fixedEvents, hasDemoContent] = await Promise.all([loadFixedEvents(associationId), associationHasDemoContent(DEMO_CHECK_MODELS, associationId)]);

    res.json({
      association: {
        name: assoc.name,
        shortCode: assoc.shortCode,
        district: assoc.district,
        state: assoc.state,
      },
      settings: {
        defaultTheme: settings?.defaultTheme || 'dark',
        showEventsCalendarPublic: settings?.showEventsCalendarPublic ?? true,
        siteBrandName: settings?.siteBrandName || assoc.shortCode,
        siteFullName: settings?.siteFullName || assoc.name,
        ageCategoryRules: ageRules,
      },
      hero,
      homeRules,
      seo: seo || null,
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
            successMessage: enquiryConfig.successMessage,
          }
        : null,
      hasDemoContent,
      fixedEvents,
    });
  }),
);

export default router;
