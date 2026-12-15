import { Modal } from '../../../shared/Modal.jsx';

export function UserModal({ open, editingUserId, userForm, setUserForm, roles, onSave, onClose }) {
  return (
    <>
      {/* Admin User Modal */}
      <Modal open={open} onClose={onClose} eyebrow="ADMIN ACCOUNT" title={editingUserId ? 'Edit Admin User' : 'New Admin User'}>
        <form onSubmit={onSave} className="flex flex-col gap-3">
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
            <span className="text-xs font-semibold">{editingUserId ? 'New password (leave blank to keep current)' : 'Password (min 8 chars)'}</span>
            <input
              type="password"
              required={!editingUserId}
              minLength={10}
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
                <option key={r._id} value={r._id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <label className="inline-flex items-center gap-2 py-1">
            <input type="checkbox" checked={userForm.isActive} onChange={(e) => setUserForm({ ...userForm, isActive: e.target.checked })} />
            <span className="text-sm font-semibold">Account active</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="jdwa-btn-outline px-4 py-2 rounded-lg text-sm">
              Cancel
            </button>
            <button type="submit" className="jdwa-btn-primary px-5 py-2 rounded-lg text-sm">
              Save User
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
