import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../shared/AuthContext.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { ADMIN_GROUPS } from './cmsConfig.js';

export function DashboardPage() {
  const { user, hasPermission } = useAuth();

  return (
    <div className="flex flex-col gap-6">
      <SEOHead title="Admin Dashboard" description="JDWA Permission-Based Content & Governance Dashboard" />
      <div className="jdwa-surface rounded-xl p-6 flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">ADMIN WORKSPACE</span>
        <h1 className="font-display text-3xl text-[var(--text-primary)]">Welcome, {user?.name}</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Signed in as <strong>{user?.roleName}</strong> ({user?.associationName || 'Platform-wide access'}). Every section and action below is unlocked solely by your assigned permissions.
        </p>
        <div className="flex flex-wrap gap-1.5 pt-2">
          {(user?.permissions || []).slice(0, 12).map((p) => (
            <span key={p} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-semibold text-[var(--accent)]">
              <ShieldCheck className="w-3 h-3" /> {p}
            </span>
          ))}
          {(user?.permissions?.length || 0) > 12 && (
            <span className="text-xs text-[var(--text-muted)] self-center">
              +{user.permissions.length - 12} more permissions
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {ADMIN_GROUPS.map((grp) => {
          const items = grp.items.filter((i) => hasPermission(`${i.key}.view`));
          if (!items.length) return null;
          return (
            <div key={grp.title} className="jdwa-surface rounded-xl p-5 flex flex-col gap-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">{grp.title}</h2>
              <div className="flex flex-col gap-1.5">
                {items.map((it) => (
                  <Link
                    key={it.key}
                    to={`/admin/${it.kind === 'singleton' ? 'section' : 'collection'}/${it.key}`}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-band)] hover:border-[var(--border-strong)] border border-transparent text-sm font-semibold"
                  >
                    <span>{it.label}</span>
                    <ArrowRight className="w-4 h-4 text-[var(--accent)]" />
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
