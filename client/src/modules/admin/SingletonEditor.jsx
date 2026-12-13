import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiRequest } from '../../shared/api.js';
import { useAuth } from '../../shared/AuthContext.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { SINGLETON_SCHEMAS } from './cmsConfig.js';
import { FieldInput } from './FieldInput.jsx';

export function SingletonEditor() {
  const { resource } = useParams();
  const { hasPermission } = useAuth();
  const schema = SINGLETON_SCHEMAS[resource];

  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const canView = hasPermission(`${resource}.view`);
  const canEdit = hasPermission(`${resource}.edit`);

  useEffect(() => {
    if (!schema || !canView) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setStatus({ type: '', text: '' });
    apiRequest(`/api/admin/singletons/${resource}`)
      .then((res) => setForm(res.item || {}))
      .catch((err) => setStatus({ type: 'error', text: err.message }))
      .finally(() => setLoading(false));
  }, [resource, schema, canView]);

  if (!schema) {
    return <p className="text-sm text-rose-500">Unknown CMS section.</p>;
  }
  if (!canView) {
    return <p className="text-sm text-rose-500">Missing permission: {resource}.view</p>;
  }
  if (loading) {
    return <p className="text-sm text-[var(--text-muted)]">Loading {schema.label}…</p>;
  }

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const payload = {};
      for (const f of schema.fields) {
        payload[f.name] =
          (f.type === 'lines' || f.type === 'photoItems') && !Array.isArray(form[f.name]) ? [] : form[f.name];
      }
      const res = await apiRequest(`/api/admin/singletons/${resource}`, {
        method: 'PUT',
        body: payload
      });
      setForm(res.item || form);
      setStatus({ type: 'success', text: 'Changes saved and recorded in the audit log.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <SEOHead title={`Admin — ${schema.label}`} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">CONTENT SECTION (ONE)</span>
          <h1 className="font-display text-3xl text-[var(--text-primary)]">{schema.label}</h1>
        </div>
        {!canEdit && (
          <span className="px-3 py-1 rounded bg-[var(--badge-bg)] text-xs font-semibold text-[var(--accent)]">
            Read-only ({resource}.edit not assigned)
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="jdwa-surface rounded-xl p-6 flex flex-col gap-4">
        {schema.fields.map((field) => (
          <FieldInput
            key={field.name}
            field={field}
            value={form[field.name]}
            disabled={!canEdit}
            onChange={(val) => setForm((prev) => ({ ...prev, [field.name]: val }))}
          />
        ))}

        {status.text && (
          <p role="status" className={`text-sm font-semibold ${status.type === 'error' ? 'text-rose-500' : 'text-emerald-500'}`}>
            {status.text}
          </p>
        )}

        {canEdit && (
          <button
            type="submit"
            disabled={saving}
            className="jdwa-btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm w-fit disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving…' : 'Save Changes'}</span>
          </button>
        )}
      </form>
    </div>
  );
}
