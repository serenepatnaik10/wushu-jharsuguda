import {
  HeroConfig,
  HomePreviewRules,
  AboutConfig,
  TrainingHubConfig,
  MedalStatsConfig,
  PartnersSummary,
  ContactInfo,
  MapConfig,
  EnquiryFormConfig
} from '../../models/ContentSingletons.js';
import {
  TickerItem,
  Member,
  Coach,
  Athlete,
  Dojo,
  TrainingSession,
  AchievementProfile,
  MedalRecord,
  Championship,
  Award,
  Certificate,
  Affiliation,
  SportsBody,
  SponsorPartner,
  NewsArticle,
  GalleryPhoto,
  GalleryVideo,
  PhotoAlbum,
  EnquirySubmission,
  Faq,
  QuizQuestion
} from '../../models/ContentCollections.js';
import { cmsSchemas } from '../../shared/validators.js';

export const SINGLETON_RESOURCES = {
  hero: { model: HeroConfig, schema: cmsSchemas.hero, label: 'Hero Section' },
  homerules: { model: HomePreviewRules, schema: cmsSchemas.homerules, label: 'Home Page Preview Rules' },
  about: { model: AboutConfig, schema: cmsSchemas.about, label: 'About the Association' },
  traininghub: { model: TrainingHubConfig, schema: cmsSchemas.traininghub, label: 'Training Hub Summary' },
  medalstats: { model: MedalStatsConfig, schema: cmsSchemas.medalstats, label: 'Medal Statistics & Filters' },
  partners: { model: PartnersSummary, schema: cmsSchemas.partners, label: 'Partners Summary' },
  contact: { model: ContactInfo, schema: cmsSchemas.contact, label: 'Contact Details' },
  map: { model: MapConfig, schema: cmsSchemas.map, label: 'Map Configuration' },
  enquiryform: { model: EnquiryFormConfig, schema: cmsSchemas.enquiryform, label: 'Enquiry Form Settings' }
};

export const COLLECTION_RESOURCES = {
  ticker: { model: TickerItem, schema: cmsSchemas.ticker, label: 'Latest Updates Ticker', sort: { displayOrder: 1, createdAt: -1 } },
  members: { model: Member, schema: cmsSchemas.members, label: 'Association Members', sort: { displayOrder: 1, createdAt: 1 } },
  coaches: { model: Coach, schema: cmsSchemas.coaches, label: 'Coaches', sort: { displayOrder: 1, createdAt: 1 } },
  athletes: { model: Athlete, schema: cmsSchemas.athletes, label: 'Registered Athletes', sort: { fullName: 1 } },
  dojos: { model: Dojo, schema: cmsSchemas.dojos, label: 'Training Centres (Dojos)', sort: { centreTag: 1 } },
  sessions: { model: TrainingSession, schema: cmsSchemas.sessions, label: 'Training Sessions', sort: { sessionDate: -1 } },
  achievements: { model: AchievementProfile, schema: cmsSchemas.achievements, label: 'Achievement Profiles', sort: { createdAt: 1 } },
  medals: { model: MedalRecord, schema: cmsSchemas.medals, label: 'Championship Medal History', sort: { year: -1, createdAt: -1 } },
  championships: { model: Championship, schema: cmsSchemas.championships, label: 'Championships', sort: { createdAt: 1 } },
  awards: { model: Award, schema: cmsSchemas.awards, label: 'Awards', sort: { yearReceived: -1, createdAt: 1 } },
  certificates: { model: Certificate, schema: cmsSchemas.certificates, label: 'Certificates', sort: { issueDate: -1 } },
  affiliations: { model: Affiliation, schema: cmsSchemas.affiliations, label: 'Affiliations', sort: { affiliationDate: -1 } },
  sportsbodies: { model: SportsBody, schema: cmsSchemas.sportsbodies, label: 'Recognised Sports Bodies', sort: { createdAt: 1 } },
  sponsors: { model: SponsorPartner, schema: cmsSchemas.sponsors, label: 'Sponsors & Partners', visibilityField: 'showOnSite', sort: { createdAt: 1 } },
  news: { model: NewsArticle, schema: cmsSchemas.news, label: 'News Articles', sort: { publicationDate: -1 } },
  photos: { model: GalleryPhoto, schema: cmsSchemas.photos, label: 'Gallery Photographs', sort: { displayOrder: 1, createdAt: 1 } },
  videos: { model: GalleryVideo, schema: cmsSchemas.videos, label: 'Gallery Videos', sort: { createdAt: 1 } },
  albums: { model: PhotoAlbum, schema: cmsSchemas.albums, label: 'Photo Albums', sort: { section: 1, displayOrder: 1 } },
  messages: { model: EnquirySubmission, schema: null, readOnlyVisitor: true, label: 'Visitor Enquiry Messages', sort: { createdAt: -1 } },
  faqs: { model: Faq, schema: cmsSchemas.faqs, label: 'FAQs', sort: { displayOrder: 1, createdAt: 1 } },
  quiz: { model: QuizQuestion, schema: cmsSchemas.quiz, label: 'Wushu Quiz', sort: { difficulty: 1, createdAt: 1 } }
};
