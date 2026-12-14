import { Router } from 'express';
import PlatformSettings from '../../models/PlatformSettings.js';
import { recordAudit } from '../../services/audit.service.js';
import { calcAgeAsOfJan1, classifyAgeCategory, DEFAULT_AGE_RULES } from '../../shared/ageCategory.js';
import { requireAuth } from '../../shared/auth.middleware.js';
import { AppError, asyncHandler } from '../../shared/errors.js';
import { resolveScopedAssociationId } from '../../shared/permission.middleware.js';
import { COLLECTION_RESOURCES, SINGLETON_RESOURCES } from './cms.registry.js';

const router = Router();
router.use(requireAuth);

function assertPermission(req, permission) {
  if (!req.user.permissions.includes(permission)) {
    throw new AppError(403, `Missing required permission: ${permission}`);
  }
}

async function getAgeRulesForAssoc(associationId) {
  const settings = await PlatformSettings.findOne({ associationId }).select('ageCategoryRules').lean();
  return settings?.ageCategoryRules || DEFAULT_AGE_RULES;
}

// ---------- SINGLETON ("ONE") ROUTES ----------

router.get(
  '/singletons/:resource',
  asyncHandler(async (req, res) => {
    const key = req.params.resource;
    const spec = SINGLETON_RESOURCES[key];
    if (!spec) throw new AppError(404, 'Unknown CMS section.');

    assertPermission(req, `${key}.view`);
    const associationId = resolveScopedAssociationId(req);

    const doc = await spec.model.findOne({ associationId }).lean();
    res.json({ item: doc || { associationId } });
  })
);

router.put(
  '/singletons/:resource',
  asyncHandler(async (req, res) => {
    const key = req.params.resource;
    const spec = SINGLETON_RESOURCES[key];
    if (!spec) throw new AppError(404, 'Unknown CMS section.');

    assertPermission(req, `${key}.edit`);
    const associationId = resolveScopedAssociationId(req);

    const parsed = spec.schema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Validation failed.', parsed.error.issues);
    }

    const before = await spec.model.findOne({ associationId }).lean();
    const updated = await spec.model
      .findOneAndUpdate(
        { associationId },
        { $set: { ...parsed.data, associationId } },
        { new: true, upsert: true, runValidators: true }
      )
      .lean();

    await recordAudit({
      associationId,
      user: req.user,
      action: `${key}.edit`,
      resourceType: key,
      resourceId: String(updated._id),
      req,
      result: 'success',
      before,
      after: updated
    });

    res.json({ item: updated });
  })
);

// ---------- COLLECTION ("MANY" & "VISITOR") ROUTES ----------

router.get(
  '/collections/:resource',
  asyncHandler(async (req, res) => {
    const key = req.params.resource;
    const spec = COLLECTION_RESOURCES[key];
    if (!spec) throw new AppError(404, 'Unknown CMS collection.');

    assertPermission(req, `${key}.view`);
    const associationId = resolveScopedAssociationId(req);

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
    const skip = (page - 1) * limit;

    let query = spec.model.find({ associationId }).sort(spec.sort).skip(skip).limit(limit);
    if (key === 'achievements') {
      query = query.populate('athleteId', 'fullName centreName primaryDiscipline dateOfBirth publishConsent');
    } else if (key === 'medals') {
      query = query
        .populate('athleteId', 'fullName centreName primaryDiscipline')
        .populate('championshipId', 'name');
    }

    const [rawItems, total] = await Promise.all([
      query.lean(),
      spec.model.countDocuments({ associationId })
    ]);

    let items = rawItems;
    if (key === 'athletes' || key === 'achievements') {
      const rules = await getAgeRulesForAssoc(associationId);
      items = rawItems.map((item) => {
        if (key === 'athletes') {
          const calculatedAge = calcAgeAsOfJan1(item.dateOfBirth, rules.refYear);
          return {
            ...item,
            calculatedAge,
            computedCategory: classifyAgeCategory(calculatedAge, rules)
          };
        }
        const ath = item.athleteId;
        if (ath && typeof ath === 'object') {
          const age = calcAgeAsOfJan1(ath.dateOfBirth, rules.refYear);
          const computedCategory = classifyAgeCategory(age, rules);
          // dateOfBirth is only used server-side to compute the category; it
          // must never be returned by the achievements list.
          const { dateOfBirth: _dateOfBirth, ...safeAthlete } = ath;
          const canViewAthletes = req.user.permissions.includes('athletes.view');
          return {
            ...item,
            athleteId: canViewAthletes ? safeAthlete : { _id: ath._id },
            athleteSummary: canViewAthletes
              ? {
                  id: String(ath._id),
                  fullName: ath.fullName,
                  centreName: ath.centreName,
                  primaryDiscipline: ath.primaryDiscipline,
                  computedCategory,
                  publishConsent: ath.publishConsent
                }
              : {
                  id: String(ath._id),
                  computedCategory
                }
          };
        }
        return item;
      });
    }

    res.json({
      items,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) }
    });
  })
);

router.post(
  '/collections/:resource',
  asyncHandler(async (req, res) => {
    const key = req.params.resource;
    const spec = COLLECTION_RESOURCES[key];
    if (!spec) throw new AppError(404, 'Unknown CMS collection.');
    if (spec.readOnlyVisitor) {
      throw new AppError(405, 'Visitor submissions cannot be created from the admin panel.');
    }

    assertPermission(req, `${key}.create`);
    const associationId = resolveScopedAssociationId(req);

    const parsed = spec.schema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Validation failed.', parsed.error.issues);
    }

    const created = await spec.model.create({ ...parsed.data, associationId });

    await recordAudit({
      associationId,
      user: req.user,
      action: `${key}.create`,
      resourceType: key,
      resourceId: String(created._id),
      req,
      result: 'success',
      after: created.toObject()
    });

    res.status(201).json({ item: created });
  })
);

router.put(
  '/collections/:resource/:id',
  asyncHandler(async (req, res) => {
    const { resource: key, id } = req.params;
    const spec = COLLECTION_RESOURCES[key];
    if (!spec) throw new AppError(404, 'Unknown CMS collection.');
    if (spec.readOnlyVisitor) {
      throw new AppError(405, 'Visitor submissions cannot be edited.');
    }

    assertPermission(req, `${key}.edit`);
    const associationId = resolveScopedAssociationId(req);

    const parsed = spec.schema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Validation failed.', parsed.error.issues);
    }

    const existing = await spec.model.findOne({ _id: id, associationId }).lean();
    if (!existing) throw new AppError(404, `${spec.label} record not found.`);

    const updated = await spec.model
      .findOneAndUpdate({ _id: id, associationId }, { $set: parsed.data }, { new: true, runValidators: true })
      .lean();

    await recordAudit({
      associationId,
      user: req.user,
      action: `${key}.edit`,
      resourceType: key,
      resourceId: id,
      req,
      result: 'success',
      before: existing,
      after: updated
    });

    res.json({ item: updated });
  })
);

router.patch(
  '/collections/:resource/:id/visibility',
  asyncHandler(async (req, res) => {
    const { resource: key, id } = req.params;
    const spec = COLLECTION_RESOURCES[key];
    if (!spec) throw new AppError(404, 'Unknown CMS collection.');
    if (spec.readOnlyVisitor) {
      throw new AppError(405, 'Visitor submissions do not support hide/show.');
    }

    assertPermission(req, `${key}.hide`);
    const associationId = resolveScopedAssociationId(req);

    const field = spec.visibilityField || 'isVisible';
    const existing = await spec.model.findOne({ _id: id, associationId }).lean();
    if (!existing) throw new AppError(404, `${spec.label} record not found.`);

    const nextVisible = typeof req.body?.visible === 'boolean' ? req.body.visible : !existing[field];
    const updated = await spec.model
      .findOneAndUpdate({ _id: id, associationId }, { $set: { [field]: nextVisible } }, { new: true })
      .lean();

    await recordAudit({
      associationId,
      user: req.user,
      action: `${key}.hide`,
      resourceType: key,
      resourceId: id,
      req,
      result: 'success',
      before: { [field]: existing[field] },
      after: { [field]: updated[field] }
    });

    res.json({ item: updated });
  })
);

router.delete(
  '/collections/:resource/:id',
  asyncHandler(async (req, res) => {
    const { resource: key, id } = req.params;
    const spec = COLLECTION_RESOURCES[key];
    if (!spec) throw new AppError(404, 'Unknown CMS collection.');

    assertPermission(req, `${key}.delete`);
    const associationId = resolveScopedAssociationId(req);

    const existing = await spec.model.findOne({ _id: id, associationId }).lean();
    if (!existing) throw new AppError(404, `${spec.label} record not found.`);

    await spec.model.deleteOne({ _id: id, associationId });

    await recordAudit({
      associationId,
      user: req.user,
      action: `${key}.delete`,
      resourceType: key,
      resourceId: id,
      req,
      result: 'success',
      before: existing
    });

    res.json({ ok: true, id });
  })
);

export default router;
