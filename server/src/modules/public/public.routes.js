import { Router } from 'express';
import aboutRoutes from './about.routes.js';
import achievementsRoutes from './achievements.routes.js';
import contactRoutes from './contact.routes.js';
import faqsQuizRoutes from './faqsQuiz.routes.js';
import galleryRoutes from './gallery.routes.js';
import newsRoutes from './news.routes.js';
import siteRoutes from './site.routes.js';

const router = Router();

router.use(siteRoutes);
router.use(aboutRoutes);
router.use(achievementsRoutes);
router.use(newsRoutes);
router.use(galleryRoutes);
router.use(faqsQuizRoutes);
router.use(contactRoutes);

export default router;
