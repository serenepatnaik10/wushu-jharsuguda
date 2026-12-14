import { Pencil, Plus, Trash2, Users as UsersIcon } from 'lucide-react';
import { deleteUser } from '../../../services/adminApi.js';

export function UsersSection({ users, roles, hasPermission, setEditingUserId, setUserForm, setUserModal, loadAll, setError }) {
  return (
    <>
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold inline-flex items-center gap-2">
            <UsersIcon className="w-5 h-5 text-[var(--accent)]" /> Named Admin Accounts ({users.length})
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
                  <span className="px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold text-[var(--accent)]">{u.roleId?.name || 'Role'}</span>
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
                        isActive: u.isActive,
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
                        await deleteUser(u._id);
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
    </>
  );
}
