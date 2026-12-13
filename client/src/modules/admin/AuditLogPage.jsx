import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { SEOHead } from '../../shared/SEOHead.jsx';

export function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ user: '', action: '', from: '', to: '' });

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filters.user) qs.set('user', filters.user);
      if (filters.action) qs.set('action', filters.action);
      if (filters.from) qs.set('from', filters.from);
      if (filters.to) qs.set('to', filters.to);
      const res = await apiRequest(`/api/platform/audit-logs?${qs.toString()}`);
      setLogs(res.items || []);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="flex flex-col gap-5">
      <SEOHead title="Admin — Audit Log" />
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">APPEND-ONLY ACCOUNTABILITY</span>
        <h1 className="font-display text-3xl text-[var(--text-primary)]">Audit Log</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Permanent, append-only record of logins, content changes, visibility toggles, deletions, and settings updates.
        </p>
      </div>

      <div className="jdwa-surface rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input
          type="text"
          placeholder="Filter by user..."
          value={filters.user}
          onChange={(e) => setFilters({ ...filters, user: e.target.value })}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5 text-sm"
        />
        <input
          type="text"
          placeholder="Filter by action (e.g. hero.edit)..."
          value={filters.action}
          onChange={(e) => setFilters({ ...filters, action: e.target.value })}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5 text-sm"
        />
        <input
          type="date"
          aria-label="From date"
          value={filters.from}
          onChange={(e) => setFilters({ ...filters, from: e.target.value })}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5 text-sm"
        />
        <input
          type="date"
          aria-label="To date"
          value={filters.to}
          onChange={(e) => setFilters({ ...filters, to: e.target.value })}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5 text-sm"
        />
      </div>

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading audit entries…</p>
      ) : logs.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">No matching audit log entries.</p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {logs.map((entry) => (
            <details key={entry._id} className="jdwa-surface rounded-xl p-4">
              <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-2 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold text-[var(--accent)]">
                    {entry.action}
                  </span>
                  <span className="font-semibold text-[var(--text-primary)]">{entry.userName}</span>
                  <span className="text-xs text-[var(--text-muted)]">({entry.roleName})</span>
                  <span className={`text-xs font-bold ${entry.result === 'failure' ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {entry.result}
                  </span>
                </div>
                <span className="text-xs text-[var(--text-muted)]">
                  {new Date(entry.createdAt).toLocaleString('en-IN')} • {entry.ipAddress}
                </span>
              </summary>
              {(entry.before || entry.after || entry.note) && (
                <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] text-xs flex flex-col gap-2 overflow-x-auto">
                  {entry.note && <p><strong>Note:</strong> {entry.note}</p>}
                  {entry.before && (
                    <pre className="p-2 rounded bg-[var(--bg-band)] overflow-x-auto">
                      Before: {JSON.stringify(entry.before, null, 2)}
                    </pre>
                  )}
                  {entry.after && (
                    <pre className="p-2 rounded bg-[var(--bg-band)] overflow-x-auto">
                      After: {JSON.stringify(entry.after, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
