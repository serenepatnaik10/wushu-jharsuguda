import { Modal } from '../../../shared/Modal.jsx';

export function RoleModal({ open, editingRoleId, roleForm, setRoleForm, sections, onTogglePerm, onSave, onClose }) {
  return (
    <>
      {/* Role Permissions Matrix Modal */}
      <Modal open={open} onClose={onClose} eyebrow="ROLE MATRIX" title={editingRoleId ? 'Edit Role' : 'New Role'} maxWidth="max-w-4xl">
        <form onSubmit={onSave} className="flex flex-col gap-4">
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
                            <input type="checkbox" checked={roleForm.permissions.includes(perm)} onChange={() => onTogglePerm(perm)} />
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
            <button type="button" onClick={onClose} className="jdwa-btn-outline px-4 py-2 rounded-lg text-sm">
              Cancel
            </button>
            <button type="submit" className="jdwa-btn-primary px-5 py-2 rounded-lg text-sm">
              Save Role
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
