import { Router } from 'express';
import { asyncHandler } from '../../shared/errors.js';
import { GalleryPhoto, GalleryVideo, PhotoAlbum } from '../../models/ContentCollections.js';
import { resolvePublicContext } from './publicContext.js';

const router = Router();

router.get(
  '/gallery',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const associationId = assoc._id;
    const [photos, videos, albums] = await Promise.all([
      GalleryPhoto.find({ associationId, isVisible: true }).sort({ displayOrder: 1 }).lean(),
      GalleryVideo.find({ associationId, isVisible: true }).lean(),
      PhotoAlbum.find({ associationId, isVisible: true }).sort({ section: 1, displayOrder: 1 }).lean(),
    ]);
    res.json({ photos, videos, albums });
  }),
);

export default router;
