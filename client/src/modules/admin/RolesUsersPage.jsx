import { Pencil, Plus, Shield, Trash2, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { useAuth } from '../../shared/AuthContext.jsx';
import { Modal } from '../../shared/Modal.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';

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
        hasPermission('roles.view') ? apiRequest('/api/platform/roles') : Promise.resolve({ items: [] }),
        hasPermission('roles.view') ? apiRequest('/api/platform/permissions') : Promise.resolve({ sections: [] }),
        hasPermission('users.view') ? apiRequest('/api/platform/users') : Promise.resolve({ items: [] })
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
        permissions: has ? prev.permissions.filter((p) => p !== perm) : [...prev.permissions, perm]
      };
    });
  };

  const saveRole = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingRoleId) {
        await apiRequest(`/api/platform/roles/${editingRoleId}`, { method: 'PUT', body: roleForm });
      } else {
        await apiRequest('/api/platform/roles', { method: 'POST', body: roleForm });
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
        await apiRequest(`/api/platform/users/${editingUserId}`, { method: 'PUT', body });
      } else {
        await apiRequest('/api/platform/users', { method: 'POST', body });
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
        <p className="text-sm text-[var(--text-muted)]">
          Roles are stored as data. Add new roles or adjust permissions without touching code.
        </p>
      </div>

      {error && <p className="text-sm text-rose-500 font-semibold">{error}</p>}

      {hasPermission('roles.view') && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold inline-flex items-center gap-2">
              <Shield className="w-5 h-5 text-[var(--accent)]" /> Roles ({roles.length})
            </h2>
            {hasPermission('roles.create') && (
              <button
                type="button"
                onClick={() => {
                  setEditingRoleId(null);
                  setRoleForm({ name: '', description: '', permissions: [] });
                  setRoleModal(true);
                }}
                className="jdwa-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs"
              >
                <Plus className="w-4 h-4" /> New Role
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roles.map((r) => (
              <div key={r._id} className="jdwa-surface rounded-xl p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[var(--text-primary)]">{r.name}</h3>
                    <p className="text-xs text-[var(--text-muted)]">{r.description}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    {hasPermission('roles.edit') && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRoleId(r._id);
                          setRoleForm({ name: r.name, description: r.description || '', permissions: r.permissions || [] });
                          setRoleModal(true);
                        }}
                        className="jdwa-btn-outline p-1.5 rounded"
                        aria-label={`Edit ${r.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {hasPermission('roles.delete') && !r.isSystem && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete role ${r.name}?`)) return;
                          try {
                            await apiRequest(`/api/platform/roles/${r._id}`, { method: 'DELETE' });
                            await loadAll();
                          } catch (err) {
                            setError(err.message);
                          }
                        }}
                        className="p-1.5 rounded border border-rose-500/40 text-rose-500"
                        aria-label={`Delete ${r.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <span className="text-xs font-semibold text-[var(--accent)]">
                  {r.permissions?.length || 0} permissions assigned
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {hasPermission('users.view') && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold inline-flex items-center gap-2">
              <Users className="w-5 h-5 text-[var(--accent)]" /> Named Admin Accounts ({users.length})
            </h2>
            {hasPermission('users.create') && (
              <button
                type="button"
                onClick={() => {
                  setEditingUserId(null);
                  setUserForm({ name: '', email: '', password: '', roleId: roles[0]?._id || '', isActive: true });
                  setUserModal(true);
                }}
                className="jdwa-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs"
              >
                <Plus className="w-4 h-4" /> Add Admin User
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {users.map((u) => (
              <div key={u._id} className="jdwa-surface rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[var(--text-primary)]">{u.name}</h3>
                    <span className="px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold text-[var(--accent)]">
                      {u.roleId?.name || 'Role'}
                    </span>
                    {!u.isActive && <span className="text-xs font-bold text-rose-500">Disabled</span>}
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{u.email}</p>
                </div>
                <div className="flex gap-2">
                  {hasPermission('users.edit') && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingUserId(u._id);
                        setUserForm({
                          name: u.name,
                          email: u.email,
                          password: '',
                          roleId: u.roleId?._id || '',
                          isActive: u.isActive
                        });
                        setUserModal(true);
                      }}
                      className="jdwa-btn-outline inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  )}
                  {hasPermission('users.delete') && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete account ${u.email}?`)) return;
                        try {
                          await apiRequest(`/api/platform/users/${u._id}`, { method: 'DELETE' });
                          await loadAll();
                        } catch (err) {
                          setError(err.message);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs border border-rose-500/40 text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Role Permissions Matrix Modal */}
      <Modal open={roleModal} onClose={() => setRoleModal(false)} eyebrow="ROLE MATRIX" title={editingRoleId ? 'Edit Role' : 'New Role'} maxWidth="max-w-4xl">
        <form onSubmit={saveRole} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Role name</span>
              <input
                type="text"
                required
                value={roleForm.name}
                onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Description</span>
              <input
                type="text"
                value={roleForm.description}
                onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-band)] border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="p-2.5 font-bold">Section</th>
                  <th className="p-2.5 font-bold">Permissions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {sections.map((sec) => (
                  <tr key={sec.key}>
                    <td className="p-2.5 font-semibold">{sec.label}</td>
                    <td className="p-2.5 flex flex-wrap gap-3">
                      {sec.actions.map((act) => {
                        const perm = `${sec.key}.${act}`;
                        return (
                          <label key={perm} className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={roleForm.permissions.includes(perm)}
                              onChange={() => togglePerm(perm)}
                            />
                            <span>{act}</span>
                          </label>
                        );
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRoleModal(false)} className="jdwa-btn-outline px-4 py-2 rounded-lg text-sm">Cancel</button>
            <button type="submit" className="jdwa-btn-primary px-5 py-2 rounded-lg text-sm">Save Role</button>
          </div>
        </form>
      </Modal>

      {/* Admin User Modal */}
      <Modal open={userModal} onClose={() => setUserModal(false)} eyebrow="ADMIN ACCOUNT" title={editingUserId ? 'Edit Admin User' : 'New Admin User'}>
        <form onSubmit={saveUser} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Full name</span>
            <input
              type="text"
              required
              value={userForm.name}
              onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Email</span>
            <input
              type="email"
              required
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">
              {editingUserId ? 'New password (leave blank to keep current)' : 'Password (min 8 chars)'}
            </span>
            <input
              type="password"
              required={!editingUserId}
              minLength={8}
              value={userForm.password}
              onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Role</span>
            <select
              required
              value={userForm.roleId}
              onChange={(e) => setUserForm({ ...userForm, roleId: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            >
              <option value="">Select role…</option>
              {roles.map((r) => (
                <option key={r._id} value={r._id}>{r.name}</option>
              ))}
            </select>
          </label>
          <label className="inline-flex items-center gap-2 py-1">
            <input
              type="checkbox"
              checked={userForm.isActive}
              onChange={(e) => setUserForm({ ...userForm, isActive: e.target.checked })}
            />
            <span className="text-sm font-semibold">Account active</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setUserModal(false)} className="jdwa-btn-outline px-4 py-2 rounded-lg text-sm">Cancel</button>
            <button type="submit" className="jdwa-btn-primary px-5 py-2 rounded-lg text-sm">Save User</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
