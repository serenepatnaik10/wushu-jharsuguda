import { Router } from 'express';
import { asyncHandler } from '../../shared/errors.js';
import { Faq, PhotoAlbum, QuizQuestion } from '../../models/ContentCollections.js';
import { FaqConfig } from '../../models/ContentSingletons.js';
import { resolvePublicContext } from './publicContext.js';

const router = Router();

router.get(
  '/faqs',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const associationId = assoc._id;
    const [faqs, albums, faqConfig] = await Promise.all([
      Faq.find({ associationId, isVisible: true, publicationStatus: 'Published' }).sort({ displayOrder: 1 }).lean(),
      PhotoAlbum.find({ associationId, isVisible: true, section: 'FAQs' }).sort({ displayOrder: 1 }).lean(),
      FaqConfig.findOne({ associationId }).lean(),
    ]);
    res.json({ faqs, albums, categories: faqConfig?.categories || [] });
  }),
);

router.get(
  '/quiz',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const questions = await QuizQuestion.find({ associationId: assoc._id, isVisible: true }).sort({ difficulty: 1, createdAt: 1 }).lean();
    res.json({ questions });
  }),
);

export default router;
