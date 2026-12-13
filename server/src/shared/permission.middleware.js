import { AppError } from './errors.js';

/**
 * Enforces permission checks by `page.action` — NEVER by role name.
 */
export function requirePermission(permission) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required.'));
    }
    const perms = req.user.permissions || [];
    if (!perms.includes(permission)) {
      return next(new AppError(403, `Missing required permission: ${permission}`));
    }
    return next();
  };
}

export function requireAnyPermission(permissionList) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required.'));
    }
    const perms = req.user.permissions || [];
    const allowed = permissionList.some((p) => perms.includes(p));
    if (!allowed) {
      return next(new AppError(403, 'You do not have permission to perform this action.'));
    }
    return next();
  };
}

/**
 * Ensures association admins only access their own association's records.
 * Platform-scoped roles can pass `?associationId=...` or manage default association.
 */
export function resolveScopedAssociationId(req) {
  if (req.user?.isPlatformScope && req.query?.associationId) {
    return String(req.query.associationId);
  }
  if (req.user?.isPlatformScope && req.body?.associationId) {
    return String(req.body.associationId);
  }
  if (!req.user?.associationId) {
    throw new AppError(403, 'No association is assigned to this account.');
  }
  return req.user.associationId;
}
