import crypto from 'node:crypto';
import { env } from '../config/env.js';
import Session from '../models/Session.js';
import User from '../models/User.js';
import PlatformSettings from '../models/PlatformSettings.js';
import { AppError } from './errors.js';

export function hashSessionToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'lax',
    path: '/',
  };
}

/**
 * Verifies the HttpOnly session cookie against DB-stored sessions.
 * Enforces inactivity timeout and invalidation after password change.
 */
export async function requireAuth(req, res, next) {
  try {
    const rawToken = req.cookies?.[env.cookieName];
    if (!rawToken) {
      return next(new AppError(401, 'Authentication required. Please sign in.'));
    }

    const tokenHash = hashSessionToken(rawToken);
    const session = await Session.findOne({ tokenHash });
    if (!session || session.expiresAt <= new Date()) {
      if (session) await Session.deleteOne({ _id: session._id });
      res.clearCookie(env.cookieName, getCookieOptions());
      return next(new AppError(401, 'Session expired. Please sign in again.'));
    }

    const user = await User.findById(session.userId).populate('roleId').populate('associationId');
    if (!user || !user.isActive || !user.roleId) {
      await Session.deleteOne({ _id: session._id });
      res.clearCookie(env.cookieName, getCookieOptions());
      return next(new AppError(401, 'Account is disabled or unavailable.'));
    }

    // Check passwordChangedAt vs session createdAt
    if (user.passwordChangedAt && session.createdAt < user.passwordChangedAt) {
      await Session.deleteOne({ _id: session._id });
      res.clearCookie(env.cookieName, getCookieOptions());
      return next(new AppError(401, 'Session ended because your password was changed.'));
    }

    // Check configurable inactivity timeout
    let inactivityMinutes = 60;
    const assocId = user.associationId?._id || session.associationId;
    if (assocId) {
      const settings = await PlatformSettings.findOne({ associationId: assocId }).select('sessionInactivityMinutes').lean();
      if (settings?.sessionInactivityMinutes) {
        inactivityMinutes = settings.sessionInactivityMinutes;
      }
    }

    const cutoff = new Date(Date.now() - inactivityMinutes * 60 * 1000);
    if (session.lastActivityAt < cutoff) {
      await Session.deleteOne({ _id: session._id });
      res.clearCookie(env.cookieName, getCookieOptions());
      return next(new AppError(401, 'Logged out due to inactivity. Please sign in again.'));
    }

    session.lastActivityAt = new Date();
    await session.save();

    req.session = session;
    req.user = {
      id: String(user._id),
      _id: user._id,
      name: user.name,
      email: user.email,
      roleId: String(user.roleId._id),
      roleName: user.roleId.name,
      isPlatformScope: Boolean(user.roleId.isPlatformScope),
      permissions: user.roleId.permissions || [],
      associationId: user.associationId ? String(user.associationId._id) : null,
      associationSlug: user.associationId?.slug || null,
      associationName: user.associationId?.name || null,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}
