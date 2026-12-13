import { ExternalLink, FileClock, KeyRound, LogOut, Menu, Moon, Settings, Shield, Sun, Users, X } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../shared/api.js';
import { useAuth } from '../../shared/AuthContext.jsx';
import { Modal } from '../../shared/Modal.jsx';
import { useTheme } from '../../shared/ThemeContext.jsx';
import { ADMIN_GROUPS } from './cmsConfig.js';

export function AdminLayout() {
  const { user, loading, hasPermission, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-[var(--text-muted)]">Verifying session…</div>;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg('');
    try {
      await apiRequest('/api/auth/change-password', { method: 'POST', body: pwForm });
      setPwOpen(false);
      await logout();
      navigate('/admin/login');
    } catch (err) {
      setPwMsg(err.message || 'Could not update password.');
    }
  };

  const navLinkCls = ({ isActive }) =>
    `block px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
      isActive
        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
        : 'text-[var(--text-primary)] hover:bg-[var(--badge-bg)]'
    }`;

  const sidebarContent = (
    <div className="flex flex-col gap-5 p-4">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
        <Link to="/admin" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
          <img src="/images/logo-jdwa.svg" alt="JDWA" className="w-8 h-8 rounded" />
          <div>
            <span className="font-display text-lg text-[var(--accent)] block leading-none">JDWA ADMIN</span>
            <span className="text-xs text-[var(--text-muted)]">{user.associationName || 'All Associations'}</span>
          </div>
        </Link>
      </div>

      <NavLink to="/admin" end className={navLinkCls} onClick={() => setSidebarOpen(false)}>
        Overview &amp; Permissions
      </NavLink>

      {ADMIN_GROUPS.map((grp) => {
        const visibleItems = grp.items.filter((it) => hasPermission(`${it.key}.view`));
        if (!visibleItems.length) return null;
        return (
          <div key={grp.title} className="flex flex-col gap-1">
            <span className="px-2 text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              {grp.title}
            </span>
            {visibleItems.map((it) => (
              <NavLink
                key={it.key}
                to={`/admin/${it.kind === 'singleton' ? 'section' : 'collection'}/${it.key}`}
                className={navLinkCls}
                onClick={() => setSidebarOpen(false)}
              >
                {it.label}
              </NavLink>
            ))}
          </div>
        );
      })}

      {(hasPermission('users.view') || hasPermission('roles.view') || hasPermission('settings.view') || hasPermission('audit.view')) && (
        <div className="flex flex-col gap-1 pt-2 border-t border-[var(--border-subtle)]">
          <span className="px-2 text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
            Governance
          </span>
          {(hasPermission('users.view') || hasPermission('roles.view')) && (
            <NavLink to="/admin/roles-users" className={navLinkCls} onClick={() => setSidebarOpen(false)}>
              <span className="inline-flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Roles &amp; Users</span>
            </NavLink>
          )}
          {hasPermission('settings.view') && (
            <NavLink to="/admin/settings" className={navLinkCls} onClick={() => setSidebarOpen(false)}>
              <span className="inline-flex items-center gap-1.5"><Settings className="w-3.5 h-3.5" /> Platform Settings</span>
            </NavLink>
          )}
          {hasPermission('audit.view') && (
            <NavLink to="/admin/audit-logs" className={navLinkCls} onClick={() => setSidebarOpen(false)}>
              <span className="inline-flex items-center gap-1.5"><FileClock className="w-3.5 h-3.5" /> Audit Log</span>
            </NavLink>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-y-auto max-h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] overflow-y-auto h-full">
            <div className="flex justify-end p-3">
              <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Close admin menu" className="p-1.5 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            {sidebarContent}
          </div>
          <div className="flex-1 bg-black/60" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin navigation"
              className="lg:hidden p-1.5 rounded border border-[var(--border-subtle)]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <span className="text-sm font-semibold truncate">{user.name}</span>
              <span className="hidden sm:inline px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold text-[var(--accent)]">
                {user.roleName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/" className="jdwa-btn-outline inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs">
              <ExternalLink className="w-3.5 h-3.5" /> <span className="hidden sm:inline">View Site</span>
            </Link>
            <button type="button" onClick={toggleTheme} aria-label="Toggle theme" className="jdwa-btn-outline p-1.5 rounded">
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setPwOpen(true)}
              className="jdwa-btn-outline inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs"
            >
              <KeyRound className="w-3.5 h-3.5" /> <span className="hidden md:inline">Password</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="jdwa-btn-primary inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs"
            >
              <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <Modal open={pwOpen} onClose={() => setPwOpen(false)} eyebrow="SECURITY" title="Change Password">
        <form onSubmit={handlePasswordChange} className="flex flex-col gap-3">
          <p className="text-xs text-[var(--text-muted)]">
            Changing your password signs out all active sessions for your account.
          </p>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Current password</span>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">New password (min 8 chars)</span>
            <input
              type="password"
              required
              minLength={8}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
          </label>
          {pwMsg && <p className="text-xs text-rose-500 font-semibold">{pwMsg}</p>}
          <button type="submit" className="jdwa-btn-primary px-4 py-2 rounded-lg text-sm w-fit">
            Update Password
          </button>
        </form>
      </Modal>
    </div>
  );
}
