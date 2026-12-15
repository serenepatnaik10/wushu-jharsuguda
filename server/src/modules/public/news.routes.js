import { Router } from 'express';
import { asyncHandler } from '../../shared/errors.js';
import { NewsArticle } from '../../models/ContentCollections.js';
import { resolvePublicContext, loadFixedEvents } from './publicContext.js';

const router = Router();

router.get(
  '/news',
  asyncHandler(async (req, res) => {
    const { assoc, settings } = await resolvePublicContext(req);
    const associationId = assoc._id;
    const articles = await NewsArticle.find({
      associationId,
      isVisible: true,
      publicationStatus: 'Published',
    })
      .sort({ publicationDate: -1 })
      .lean();

    const fixedEvents = await loadFixedEvents(associationId);
    res.json({
      articles,
      showEventsCalendarPublic: settings?.showEventsCalendarPublic ?? true,
      fixedEvents,
    });
  }),
);

router.get(
  '/news/:id',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const article = await NewsArticle.findOne({
      _id: req.params.id,
      associationId: assoc._id,
      isVisible: true,
      publicationStatus: 'Published',
    }).lean();
    if (!article) throw new AppError(404, 'Article not found.');
    res.json({ article });
  }),
);

export default router;
