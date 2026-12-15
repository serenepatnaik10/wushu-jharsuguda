import { CMS_CONTACT_COMMUNITY_SCHEMAS } from './validators/cmsContactCommunity.js';
import { CMS_DOJOS_ACHIEVEMENTS_SCHEMAS } from './validators/cmsDojosAchievements.js';
import { CMS_HOME_ABOUT_SCHEMAS } from './validators/cmsHomeAbout.js';
import { CMS_NEWS_GALLERY_SCHEMAS } from './validators/cmsNewsGallery.js';
import { CMS_RECOGNITION_SCHEMAS } from './validators/cmsRecognition.js';
import { CMS_SEO_FAQ_SCHEMAS } from './validators/cmsSeoFaq.js';

export { MIN_PASSWORD_LENGTH, changePasswordSchema, enquirySubmissionSchema, loginSchema } from './validators/authSchemas.js';
export { createUserSchema, roleSchema, settingsSchema, updateUserSchema } from './validators/platformSchemas.js';
export { isSafeInternalLink, isSafeUrl, safeInternalLink, safeUrl } from './validators/urlSafety.js';

export const cmsSchemas = {
  ...CMS_HOME_ABOUT_SCHEMAS,
  ...CMS_DOJOS_ACHIEVEMENTS_SCHEMAS,
  ...CMS_RECOGNITION_SCHEMAS,
  ...CMS_NEWS_GALLERY_SCHEMAS,
  ...CMS_CONTACT_COMMUNITY_SCHEMAS,
  ...CMS_SEO_FAQ_SCHEMAS,
};
