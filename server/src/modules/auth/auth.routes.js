import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { env } from '../../config/env.js';
import User from '../../models/User.js';
import Session from '../../models/Session.js';
import { recordAudit } from '../../services/audit.service.js';
import { requireAuth, hashSessionToken, getCookieOptions } from '../../shared/auth.middleware.js';
import { asyncHandler, AppError } from '../../shared/errors.js';
import { authRateLimiter } from '../../shared/rateLimit.js';
import { loginSchema, changePasswordSchema } from '../../shared/validators.js';

const router = Router();

router.post(
  '/login',
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Invalid credentials payload.');
    }

    const { email, password } = parsed.data;
    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+passwordHash')
      .populate('roleId')
      .populate('associationId');

    if (!user || !user.isActive || !user.roleId) {
      await recordAudit({
        action: 'auth.login_failed',
        resourceType: 'session',
        req,
        result: 'failure',
        note: `Unknown or inactive account: ${email}`
      });
      throw new AppError(401, 'Invalid email or password.');
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      await recordAudit({
        associationId: user.associationId?._id || null,
        user: { _id: user._id, name: user.name, roleName: user.roleId.name },
        action: 'auth.login_failed',
        resourceType: 'session',
        resourceId: String(user._id),
        req,
        result: 'failure',
        note: 'Incorrect password'
      });
      throw new AppError(401, 'Invalid email or password.');
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await Session.create({
      tokenHash,
      userId: user._id,
      associationId: user.associationId?._id || null,
      ipAddress: req.ip || '',
      userAgent: req.headers['user-agent'] || '',
      lastActivityAt: new Date(),
      expiresAt
    });

    user.lastLoginAt = new Date();
    await user.save();

    res.cookie(env.cookieName, rawToken, { ...getCookieOptions(), expires: expiresAt });

    await recordAudit({
      associationId: user.associationId?._id || null,
      user: { _id: user._id, name: user.name, roleName: user.roleId.name },
      action: 'auth.login',
      resourceType: 'session',
      resourceId: String(user._id),
      req,
      result: 'success'
    });

    res.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        roleId: String(user.roleId._id),
        roleName: user.roleId.name,
        isPlatformScope: Boolean(user.roleId.isPlatformScope),
        permissions: user.roleId.permissions || [],
        associationId: user.associationId ? String(user.associationId._id) : null,
        associationSlug: user.associationId?.slug || null,
        associationName: user.associationId?.name || null
      }
    });
  })
);

router.post(
  '/logout',
  requireAuth,
  asyncHandler(async (req, res) => {
    await Session.deleteOne({ _id: req.session._id });
    res.clearCookie(env.cookieName, getCookieOptions());

    await recordAudit({
      associationId: req.user.associationId,
      user: req.user,
      action: 'auth.logout',
      resourceType: 'session',
      resourceId: req.user.id,
      req,
      result: 'success'
    });

    res.json({ ok: true });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
);

router.post(
  '/change-password',
  requireAuth,
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Invalid password payload.');
    }

    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!user) throw new AppError(404, 'User not found.');

    const matches = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
    if (!matches) {
      throw new AppError(400, 'Current password is incorrect.');
    }

    user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    user.passwordChangedAt = new Date();
    await user.save();

    // End all sessions for this user when password changes (SOP requirement).
    await Session.deleteMany({ userId: user._id });
    res.clearCookie(env.cookieName, getCookieOptions());

    await recordAudit({
      associationId: req.user.associationId,
      user: req.user,
      action: 'auth.password_changed',
      resourceType: 'user',
      resourceId: req.user.id,
      req,
      result: 'success'
    });

    res.json({ ok: true, message: 'Password updated. All sessions have been signed out.' });
  })
);

export default router;
