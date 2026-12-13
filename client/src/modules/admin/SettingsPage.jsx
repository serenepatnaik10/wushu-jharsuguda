import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { useAuth } from '../../shared/AuthContext.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';

export function SettingsPage() {
  const { hasPermission } = useAuth();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const canEdit = hasPermission('settings.edit');

  useEffect(() => {
    apiRequest('/api/platform/settings')
      .then((res) => setForm(res.item))
      .catch((err) => setStatus({ type: 'error', text: err.message }))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !form) {
    return <p className="text-sm text-[var(--text-muted)]">Loading platform settings…</p>;
  }

  const updateAge = (band, key, val) => {
    setForm((prev) => ({
      ...prev,
      ageCategoryRules: {
        ...prev.ageCategoryRules,
        [band]: { ...prev.ageCategoryRules[band], [key]: Number(val) }
      }
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await apiRequest('/api/platform/settings', { method: 'PUT', body: form });
      setForm(res.item);
      setStatus({ type: 'success', text: 'Platform settings updated.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const inputCls = 'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)]';

  return (
    <div className="flex flex-col gap-5">
      <SEOHead title="Admin — Platform Settings" />
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">PLATFORM CONFIGURATION</span>
        <h1 className="font-display text-3xl text-[var(--text-primary)]">Platform Settings</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Configurable rules, limits, and feature toggles controlled without changing code.
        </p>
      </div>

      <form onSubmit={handleSave} className="jdwa-surface rounded-xl p-6 flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Brand Short Name</span>
            <input
              type="text"
              disabled={!canEdit}
              value={form.siteBrandName}
              onChange={(e) => setForm({ ...form, siteBrandName: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Association Full Name</span>
            <input
              type="text"
              disabled={!canEdit}
              value={form.siteFullName}
              onChange={(e) => setForm({ ...form, siteFullName: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Default Theme Mode</span>
            <select
              disabled={!canEdit}
              value={form.defaultTheme}
              onChange={(e) => setForm({ ...form, defaultTheme: e.target.value })}
              className={inputCls}
            >
              <option value="dark">Dark Mode (Copper &amp; Charcoal)</option>
              <option value="light">Light Mode (Warm Ivory &amp; Copper)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Session Inactivity Timeout (minutes)</span>
            <input
              type="number"
              disabled={!canEdit}
              value={form.sessionInactivityMinutes}
              onChange={(e) => setForm({ ...form, sessionInactivityMinutes: Number(e.target.value) })}
              className={inputCls}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Audit Log Retention (days)</span>
            <input
              type="number"
              disabled={!canEdit}
              value={form.auditRetentionDays}
              onChange={(e) => setForm({ ...form, auditRetentionDays: Number(e.target.value) })}
              className={inputCls}
            />
          </label>
          <label className="inline-flex items-center gap-2.5 self-end py-2">
            <input
              type="checkbox"
              disabled={!canEdit}
              checked={Boolean(form.showEventsCalendarPublic)}
              onChange={(e) => setForm({ ...form, showEventsCalendarPublic: e.target.checked })}
            />
            <span className="text-sm font-semibold">Show fixed public Events Calendar on News page</span>
          </label>
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--accent)]">
            Age Category Rules (Calculated as of 1 January)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Reference Year</span>
              <input
                type="number"
                disabled={!canEdit}
                value={form.ageCategoryRules.refYear}
                onChange={(e) =>
                  setForm({ ...form, ageCategoryRules: { ...form.ageCategoryRules, refYear: Number(e.target.value) } })
                }
                className={inputCls}
              />
            </label>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Sub-Junior (Min–Max)</span>
              <div className="flex gap-1.5">
                <input type="number" disabled={!canEdit} value={form.ageCategoryRules.subJunior.min} onChange={(e) => updateAge('subJunior', 'min', e.target.value)} className={inputCls} />
                <input type="number" disabled={!canEdit} value={form.ageCategoryRules.subJunior.max} onChange={(e) => updateAge('subJunior', 'max', e.target.value)} className={inputCls} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Junior (Min–Max)</span>
              <div className="flex gap-1.5">
                <input type="number" disabled={!canEdit} value={form.ageCategoryRules.junior.min} onChange={(e) => updateAge('junior', 'min', e.target.value)} className={inputCls} />
                <input type="number" disabled={!canEdit} value={form.ageCategoryRules.junior.max} onChange={(e) => updateAge('junior', 'max', e.target.value)} className={inputCls} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Senior (Min–Max)</span>
              <div className="flex gap-1.5">
                <input type="number" disabled={!canEdit} value={form.ageCategoryRules.senior.min} onChange={(e) => updateAge('senior', 'min', e.target.value)} className={inputCls} />
                <input type="number" disabled={!canEdit} value={form.ageCategoryRules.senior.max} onChange={(e) => updateAge('senior', 'max', e.target.value)} className={inputCls} />
              </div>
            </div>
          </div>
        </div>

        {status.text && (
          <p className={`text-sm font-semibold ${status.type === 'error' ? 'text-rose-500' : 'text-emerald-500'}`}>
            {status.text}
          </p>
        )}

        {canEdit && (
          <button type="submit" disabled={saving} className="jdwa-btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm w-fit">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving…' : 'Save Platform Settings'}</span>
          </button>
        )}
      </form>
    </div>
  );
}
