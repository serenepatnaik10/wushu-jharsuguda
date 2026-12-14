import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { SECTION_SPECS } from '../../config/permissions.js';
import AuditLog from '../../models/AuditLog.js';
import PlatformSettings from '../../models/PlatformSettings.js';
import Role from '../../models/Role.js';
import Session from '../../models/Session.js';
import User from '../../models/User.js';
import { recordAudit, sanitizeAuditPayload } from '../../services/audit.service.js';
import {
  assertPermissionsAssignable,
  assertRoleEditable,
  assertSelfAccountUpdateAllowed,
  isPlatformScopeUser,
  loadAssignableRole,
  loadScopedRecord,
  resolveRolePlatformScope,
  scopedFilter
} from '../../shared/accessGuards.js';
import { requireAuth } from '../../shared/auth.middleware.js';
import { AppError, asyncHandler } from '../../shared/errors.js';
import { requirePermission, resolveScopedAssociationId } from '../../shared/permission.middleware.js';
import { createUserSchema, roleSchema, settingsSchema, updateUserSchema } from '../../shared/validators.js';

const router = Router();
router.use(requireAuth);

export function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parseAuditDateFilter(value, field) {
  if (value === undefined || value === null || value === '') return null;
  const raw = String(value).trim();
  const invalid = () => {
    throw new AppError(400, `Invalid "${field}" date filter. Provide a valid date such as 2026-01-01.`);
  };
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (dateOnly) {
    const [, y, m, d] = dateOnly;
    const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
    if (
      date.getUTCFullYear() !== Number(y) ||
      date.getUTCMonth() !== Number(m) - 1 ||
      date.getUTCDate() !== Number(d)
    ) {
      invalid();
    }
    return date;
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) invalid();
  return date;
}

// Catalog of all permissions (grouped by section) for building role editor UI
router.get(
  '/permissions',
  requirePermission('roles.view'),
  asyncHandler(async (_req, res) => {
    res.json({ sections: SECTION_SPECS });
  })
);

// ---------- ROLES (data-driven) ----------

router.get(
  '/roles',
  requirePermission('roles.view'),
  asyncHandler(async (req, res) => {
    const filter = isPlatformScopeUser(req)
      ? { $or: [{ associationId: resolveScopedAssociationId(req) }, { associationId: null }] }
      : { associationId: req.user.associationId };
    const roles = await Role.find(filter)
      .sort({ isPlatformScope: -1, name: 1 })
      .lean();
    res.json({ items: roles });
  })
);

router.post(
  '/roles',
  requirePermission('roles.create'),
  asyncHandler(async (req, res) => {
    const parsed = roleSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Invalid role data.');
    }
    assertPermissionsAssignable(req, parsed.data.permissions);
    const isPlatformScope = resolveRolePlatformScope(req, parsed.data.isPlatformScope);
    const associationId = resolveScopedAssociationId(req);
    const created = await Role.create({
      name: parsed.data.name,
      description: parsed.data.description,
      permissions: parsed.data.permissions,
      isPlatformScope,
      associationId: isPlatformScope ? null : associationId
    });

    await recordAudit({
      associationId,
      user: req.user,
      action: 'roles.create',
      resourceType: 'role',
      resourceId: String(created._id),
      req,
      after: created.toObject()
    });
    res.status(201).json({ item: created });
  })
);

router.put(
  '/roles/:id',
  requirePermission('roles.edit'),
  asyncHandler(async (req, res) => {
    const parsed = roleSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Invalid role data.');
    }
    const existing = await loadScopedRecord(Role, req, req.params.id, { label: 'Role' });
    assertRoleEditable(req, existing);
    assertPermissionsAssignable(req, parsed.data.permissions);

    const updated = await Role.findOneAndUpdate(
      scopedFilter(req, { _id: req.params.id }),
      { $set: { name: parsed.data.name, description: parsed.data.description, permissions: parsed.data.permissions } },
      { new: true, runValidators: true }
    ).lean();

    await recordAudit({
      associationId: req.user.associationId,
      user: req.user,
      action: 'roles.edit',
      resourceType: 'role',
      resourceId: req.params.id,
      req,
      before: existing,
      after: updated
    });
    res.json({ item: updated });
  })
);

router.delete(
  '/roles/:id',
  requirePermission('roles.delete'),
  asyncHandler(async (req, res) => {
    const existing = await loadScopedRecord(Role, req, req.params.id, { label: 'Role' });
    if (existing.isSystem) {
      throw new AppError(400, 'System roles cannot be deleted.');
    }
    const assignedCount = await User.countDocuments({ roleId: req.params.id });
    if (assignedCount > 0) {
      throw new AppError(400, 'Reassign users before deleting this role.');
    }

    await Role.deleteOne(scopedFilter(req, { _id: req.params.id }));
    await recordAudit({
      associationId: req.user.associationId,
      user: req.user,
      action: 'roles.delete',
      resourceType: 'role',
      resourceId: req.params.id,
      req,
      before: existing
    });
    res.json({ ok: true });
  })
);

// ---------- NAMED ADMIN USERS ----------

router.get(
  '/users',
  requirePermission('users.view'),
  asyncHandler(async (req, res) => {
    const associationId = resolveScopedAssociationId(req);
    const filter = req.user.isPlatformScope ? {} : { associationId };
    const users = await User.find(filter)
      .select('-passwordHash')
      .populate('roleId', 'name isPlatformScope')
      .populate('associationId', 'name slug')
      .sort({ createdAt: 1 })
      .lean();
    res.json({ items: users });
  })
);

router.post(
  '/users',
  requirePermission('users.create'),
  asyncHandler(async (req, res) => {
    const parsed = createUserSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Invalid user data.');
    }
    const associationId = resolveScopedAssociationId(req);
    const role = await loadAssignableRole(req, Role, parsed.data.roleId);

    const exists = await User.findOne({ email: parsed.data.email.toLowerCase() }).lean();
    if (exists) throw new AppError(409, 'An admin account with this email already exists.');

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const created = await User.create({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      roleId: role._id,
      associationId: role.isPlatformScope ? null : associationId,
      isActive: parsed.data.isActive
    });

    const safeUser = await User.findById(created._id).select('-passwordHash').populate('roleId', 'name').lean();
    await recordAudit({
      associationId,
      user: req.user,
      action: 'users.create',
      resourceType: 'user',
      resourceId: String(created._id),
      req,
      after: safeUser
    });

    res.status(201).json({ item: safeUser });
  })
);

router.put(
  '/users/:id',
  requirePermission('users.edit'),
  asyncHandler(async (req, res) => {
    const parsed = updateUserSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Invalid user update payload.');
    }

    const existing = await loadScopedRecord(User, req, req.params.id, { label: 'User', select: '-passwordHash' });

    assertSelfAccountUpdateAllowed(req, req.params.id, parsed.data, existing.roleId);
    if (parsed.data.roleId !== undefined) {
      await loadAssignableRole(req, Role, parsed.data.roleId);
    }

    const updates = {};
    if (parsed.data.name !== undefined) updates.name = parsed.data.name;
    if (parsed.data.email !== undefined) updates.email = parsed.data.email.toLowerCase();
    if (parsed.data.roleId !== undefined) updates.roleId = parsed.data.roleId;
    if (parsed.data.isActive !== undefined) updates.isActive = parsed.data.isActive;
    if (parsed.data.password) {
      updates.passwordHash = await bcrypt.hash(parsed.data.password, 12);
      updates.passwordChangedAt = new Date();
    }

    const updated = await User.findOneAndUpdate(scopedFilter(req, { _id: req.params.id }), { $set: updates }, { new: true, runValidators: true })
      .select('-passwordHash')
      .populate('roleId', 'name')
      .lean();

    if (parsed.data.password || parsed.data.isActive === false) {
      await Session.deleteMany({ userId: req.params.id });
    }

    await recordAudit({
      associationId: req.user.associationId,
      user: req.user,
      action: 'users.edit',
      resourceType: 'user',
      resourceId: req.params.id,
      req,
      before: existing,
      after: updated
    });

    res.json({ item: updated });
  })
);

router.delete(
  '/users/:id',
  requirePermission('users.delete'),
  asyncHandler(async (req, res) => {
    if (String(req.params.id) === req.user.id) {
      throw new AppError(400, 'You cannot delete your own active account.');
    }
    const existing = await loadScopedRecord(User, req, req.params.id, { label: 'User', select: '-passwordHash' });

    await Session.deleteMany({ userId: req.params.id });
    await User.deleteOne(scopedFilter(req, { _id: req.params.id }));

    await recordAudit({
      associationId: req.user.associationId,
      user: req.user,
      action: 'users.delete',
      resourceType: 'user',
      resourceId: req.params.id,
      req,
      before: existing
    });

    res.json({ ok: true });
  })
);

// ---------- PLATFORM SETTINGS (Platform Admin only) ----------

router.get(
  '/settings',
  requirePermission('settings.view'),
  asyncHandler(async (req, res) => {
    const associationId = resolveScopedAssociationId(req);
    const settings = await PlatformSettings.findOne({ associationId }).lean();
    res.json({ item: settings });
  })
);

router.put(
  '/settings',
  requirePermission('settings.edit'),
  asyncHandler(async (req, res) => {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Invalid settings payload.');
    }
    const associationId = resolveScopedAssociationId(req);
    const before = await PlatformSettings.findOne({ associationId }).lean();
    const updated = await PlatformSettings.findOneAndUpdate(
      { associationId },
      { $set: { ...parsed.data, associationId } },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    await recordAudit({
      associationId,
      user: req.user,
      action: 'settings.edit',
      resourceType: 'settings',
      resourceId: String(updated._id),
      req,
      before,
      after: updated
    });

    res.json({ item: updated });
  })
);

// ---------- APPEND-ONLY AUDIT LOG VIEWER ----------

router.get(
  '/audit-logs',
  requirePermission('audit.view'),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 40));
    const skip = (page - 1) * limit;

    const filter = {};
    if (!req.user.isPlatformScope && req.user.associationId) {
      filter.associationId = req.user.associationId;
    }
    if (req.query.user) {
      filter.userName = { $regex: escapeRegExp(String(req.query.user).trim()), $options: 'i' };
    }
    if (req.query.action) {
      filter.action = { $regex: escapeRegExp(String(req.query.action).trim()), $options: 'i' };
    }
    const fromDate = parseAuditDateFilter(req.query.from, 'from');
    const toDate = parseAuditDateFilter(req.query.to, 'to');
    if (fromDate && toDate && fromDate > toDate) {
      throw new AppError(400, 'Invalid date range: "from" must be on or before "to".');
    }
    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = fromDate;
      if (toDate) filter.createdAt.$lte = toDate;
    }

    const [rawItems, total] = await Promise.all([
      AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      AuditLog.countDocuments(filter)
    ]);
    // Defense in depth for entries written before write-time redaction:
    // sensitive values are stripped again on read so they are never exposed
    // to audit.view users who may not hold athletes.view.
    const items = rawItems.map((item) => ({
      ...item,
      before: sanitizeAuditPayload(item.before),
      after: sanitizeAuditPayload(item.after)
    }));

    res.json({
      items,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) }
    });
  })
);

export default router;
