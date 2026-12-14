import { useCallback, useEffect, useState } from 'react';
import { createRole, createUser, getPermissions, getRoles, getUsers, updateRole, updateUser } from '../../services/adminApi.js';
import { useAuth } from '../../shared/AuthContext.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { RoleModal } from './rolesUsers/RoleModal.jsx';
import { RolesSection } from './rolesUsers/RolesSection.jsx';
import { UserModal } from './rolesUsers/UserModal.jsx';
import { UsersSection } from './rolesUsers/UsersSection.jsx';

export function RolesUsersPage() {
  const { hasPermission } = useAuth();
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [roleModal, setRoleModal] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [roleForm, setRoleForm] = useState({ name: '', description: '', permissions: [] });

  const [userModal, setUserModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', roleId: '', isActive: true });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rolesRes, permsRes, usersRes] = await Promise.all([
        hasPermission('roles.view') ? getRoles() : Promise.resolve({ items: [] }),
        hasPermission('roles.view') ? getPermissions() : Promise.resolve({ sections: [] }),
        hasPermission('users.view') ? getUsers() : Promise.resolve({ items: [] }),
      ]);
      setRoles(rolesRes.items || []);
      setSections(permsRes.sections || []);
      setUsers(usersRes.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [hasPermission]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const togglePerm = (perm) => {
    setRoleForm((prev) => {
      const has = prev.permissions.includes(perm);
      return {
        ...prev,
        permissions: has ? prev.permissions.filter((p) => p !== perm) : [...prev.permissions, perm],
      };
    });
  };

  const saveRole = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingRoleId) {
        await updateRole(editingRoleId, roleForm);
      } else {
        await createRole(roleForm);
      }
      setRoleModal(false);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveUser = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const body = { ...userForm };
      if (editingUserId && !body.password) delete body.password;
      if (editingUserId) {
        await updateUser(editingUserId, body);
      } else {
        await createUser(body);
      }
      setUserModal(false);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className="text-sm text-[var(--text-muted)]">Loading roles and users…</p>;

  return (
    <div className="flex flex-col gap-8">
      <SEOHead title="Admin — Roles & Users" />
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">ACCESS CONTROL</span>
        <h1 className="font-display text-3xl text-[var(--text-primary)]">Roles &amp; Admin Accounts</h1>
        <p className="text-sm text-[var(--text-muted)]">Roles are stored as data. Add new roles or adjust permissions without touching code.</p>
      </div>

      {error && <p className="text-sm text-rose-500 font-semibold">{error}</p>}

      {hasPermission('roles.view') && (
        <RolesSection roles={roles} hasPermission={hasPermission} setEditingRoleId={setEditingRoleId} setRoleForm={setRoleForm} setRoleModal={setRoleModal} loadAll={loadAll} setError={setError} />
      )}

      {hasPermission('users.view') && (
        <UsersSection
          users={users}
          roles={roles}
          hasPermission={hasPermission}
          setEditingUserId={setEditingUserId}
          setUserForm={setUserForm}
          setUserModal={setUserModal}
          loadAll={loadAll}
          setError={setError}
        />
      )}

      <RoleModal
        open={roleModal}
        editingRoleId={editingRoleId}
        roleForm={roleForm}
        setRoleForm={setRoleForm}
        sections={sections}
        onTogglePerm={togglePerm}
        onSave={saveRole}
        onClose={() => setRoleModal(false)}
      />

      <UserModal open={userModal} editingUserId={editingUserId} userForm={userForm} setUserForm={setUserForm} roles={roles} onSave={saveUser} onClose={() => setUserModal(false)} />
    </div>
  );
}
