import { Router } from 'express';
import multer from 'multer';
import { env } from '../../config/env.js';
import { recordAudit } from '../../services/audit.service.js';
import { uploadFile } from '../../services/storage.service.js';
import { requireAuth } from '../../shared/auth.middleware.js';
import { AppError, asyncHandler } from '../../shared/errors.js';
import { requirePermission, resolveScopedAssociationId } from '../../shared/permission.middleware.js';
import { uploadRateLimiter } from '../../shared/rateLimit.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxUploadBytes },
});

router.post(
  '/upload',
  requireAuth,
  requirePermission('media.upload'),
  uploadRateLimiter,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const associationId = resolveScopedAssociationId(req);
    const folder = req.body?.folder || 'general';
    try {
      const uploaded = await uploadFile(req.file, folder);
      await recordAudit({
        associationId,
        user: req.user,
        action: 'media.upload',
        resourceType: 'media',
        resourceId: uploaded.storageKey,
        req,
        result: 'success',
        after: { storageKey: uploaded.storageKey, mimeType: uploaded.mimeType, size: uploaded.size },
      });
      res.status(201).json(uploaded);
    } catch (err) {
      throw new AppError(400, err.message || 'File upload failed.');
    }
  }),
);

export default router;
