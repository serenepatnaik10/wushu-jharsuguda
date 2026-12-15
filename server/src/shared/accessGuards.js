import { ALL_PERMISSIONS } from '../config/permissions.js';
import { AppError } from './errors.js';

const KNOWN_PERMISSIONS = new Set(ALL_PERMISSIONS);

export function isPlatformScopeUser(req) {
  return Boolean(req.user?.isPlatformScope);
}

/**
 * District scoping for record lookups: non-platform users only ever match
 * records belonging to their own association. Platform users are unscoped.
 */
export function scopedFilter(req, extra = {}) {
  if (isPlatformScopeUser(req)) {
    return { ...extra };
  }
  return { ...extra, associationId: req.user.associationId };
}

/**
 * Loads one record by ID within the caller's scope.
 * Records outside the caller's association behave as if they do not exist (404).
 */
export async function loadScopedRecord(model, req, id, { label = 'Record', select } = {}) {
  let query = model.findOne(scopedFilter(req, { _id: id }));
  if (select) query = query.select(select);
  const doc = await query.lean();
  if (!doc) {
    throw new AppError(404, `${label} not found.`);
  }
  return doc;
}

/**
 * Every assigned permission must exist in ALL_PERMISSIONS, and a
 * non-platform user may only assign permissions they personally hold.
 */
export function assertPermissionsAssignable(req, permissions = []) {
  for (const permission of permissions) {
    if (!KNOWN_PERMISSIONS.has(permission)) {
      throw new AppError(400, `Unknown permission: ${permission}`);
    }
  }
  if (!isPlatformScopeUser(req)) {
    const held = new Set(req.user?.permissions || []);
    const unheld = permissions.filter((permission) => !held.has(permission));
    if (unheld.length > 0) {
      throw new AppError(403, `You cannot assign permissions you do not hold: ${unheld.join(', ')}`);
    }
  }
}

/**
 * Only platform-scope users may create or assign a role with
 * isPlatformScope: true. For everyone else the flag is always saved false.
 */
export function resolveRolePlatformScope(req, requested) {
  return isPlatformScopeUser(req) ? Boolean(requested) : false;
}

/**
 * Loads the role selected for a user create/edit using the same
 * association-scope rules, then rejects it if the role grants any
 * permission the current user does not hold.
 */
export async function loadAssignableRole(req, RoleModel, roleId) {
  const role = await loadScopedRecord(RoleModel, req, roleId, { label: 'Role' });
  assertPermissionsAssignable(req, role.permissions || []);
  return role;
}

export function assertRoleEditable(req, role) {
  if (role?.isSystem && !isPlatformScopeUser(req)) {
    throw new AppError(403, 'System roles can only be edited by a platform administrator.');
  }
}

/**
 * Users must never change their own role or deactivate their own account.
 */
export function assertSelfAccountUpdateAllowed(req, targetUserId, updates, currentRoleId) {
  if (String(targetUserId) !== String(req.user?.id)) return;
  if (updates.roleId !== undefined && String(updates.roleId) !== String(currentRoleId)) {
    throw new AppError(400, 'You cannot change your own role.');
  }
  if (updates.isActive === false) {
    throw new AppError(400, 'You cannot deactivate your own account.');
  }
}

/**
 * True while any demo/sample record exists for the association. Exposed via
 * `hasDemoContent` on the public site payload (the top sample-content banner
 * itself has been removed at the owner's request; demo labelling remains).
 */
export async function associationHasDemoContent(models, associationId) {
  for (const model of models) {
    const count = await model.countDocuments({ associationId, isDemo: true });
    if (count > 0) return true;
  }
  return false;
}
