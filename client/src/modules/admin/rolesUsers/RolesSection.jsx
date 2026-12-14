import { Pencil, Plus, Shield, Trash2 } from 'lucide-react';
import { deleteRole } from '../../../services/adminApi.js';

export function RolesSection({ roles, hasPermission, setEditingRoleId, setRoleForm, setRoleModal, loadAll, setError }) {
  return (
    <>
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
                          await deleteRole(r._id);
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
              <span className="text-xs font-semibold text-[var(--accent)]">{r.permissions?.length || 0} permissions assigned</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
