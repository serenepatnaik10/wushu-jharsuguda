import { ACHIEVEMENTS_COLLECTIONS } from './cmsConfig/achievementsCollections.js';
import { CONTACT_FAQ_QUIZ_COLLECTIONS } from './cmsConfig/contactFaqQuizCollections.js';
import { DOJOS_COLLECTIONS } from './cmsConfig/dojosCollections.js';
import { HOME_ABOUT_COLLECTIONS } from './cmsConfig/homeAboutCollections.js';
import { NEWS_GALLERY_COLLECTIONS } from './cmsConfig/newsGalleryCollections.js';

export { ADMIN_GROUPS } from './cmsConfig/groups.js';
export { SINGLETON_SCHEMAS } from './cmsConfig/singletons.js';

export const COLLECTION_SCHEMAS = {
  ...HOME_ABOUT_COLLECTIONS,
  ...DOJOS_COLLECTIONS,
  ...ACHIEVEMENTS_COLLECTIONS,
  ...NEWS_GALLERY_COLLECTIONS,
  ...CONTACT_FAQ_QUIZ_COLLECTIONS,
};
