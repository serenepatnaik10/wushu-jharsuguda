import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiRequest } from '../../shared/api.js';
import { useAuth } from '../../shared/AuthContext.jsx';
import { Modal } from '../../shared/Modal.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { COLLECTION_SCHEMAS } from './cmsConfig.js';
import { FieldInput } from './FieldInput.jsx';

function getNestedValue(obj, pathStr) {
  return pathStr.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

export function CollectionManager() {
  const { resource } = useParams();
  const { hasPermission } = useAuth();
  const schema = COLLECTION_SCHEMAS[resource];

  const [items, setItems] = useState([]);
  const [lookups, setLookups] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const canView = hasPermission(`${resource}.view`);
  const canCreate = !schema?.readOnlyVisitor && hasPermission(`${resource}.create`);
  const canEdit = !schema?.readOnlyVisitor && hasPermission(`${resource}.edit`);
  const canHide = !schema?.readOnlyVisitor && hasPermission(`${resource}.hide`);
  const canDelete = hasPermission(`${resource}.delete`);

  const fetchItems = useCallback(async () => {
    if (!schema || !canView) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/api/admin/collections/${resource}?limit=200`);
      setItems(res.items || []);

      // Load any lookup collections needed by form fields
      const lookupResources = Array.from(
        new Set(schema.fields.filter((f) => f.type === 'lookup').map((f) => f.lookupResource))
      );
      if (lookupResources.length) {
        const entries = await Promise.all(
          lookupResources.map(async (lr) => {
            if (!hasPermission(`${lr}.view`)) return [lr, []];
            const lrRes = await apiRequest(`/api/admin/collections/${lr}?limit=200`);
            return [lr, lrRes.items || []];
          })
        );
        setLookups(Object.fromEntries(entries));
      }
    } catch (err) {
      setError(err.message || 'Failed to load records.');
    } finally {
      setLoading(false);
    }
  }, [resource, schema, canView, hasPermission]);

  useEffect(() => {
    setSearch('');
    fetchItems();
  }, [fetchItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => JSON.stringify(item).toLowerCase().includes(q));
  }, [items, search]);

  if (!schema) return <p className="text-sm text-rose-500">Unknown CMS collection.</p>;
  if (!canView) return <p className="text-sm text-rose-500">Missing permission: {resource}.view</p>;

  const openCreate = () => {
    const initial = {};
    for (const f of schema.fields) {
      initial[f.name] =
        f.defaultValue !== undefined
          ? f.defaultValue
          : f.type === 'boolean'
            ? false
            : f.type === 'lines' || f.type === 'photoItems'
              ? []
              : '';
    }
    setEditingId(null);
    setForm(initial);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    const initial = {};
    for (const f of schema.fields) {
      const v = item[f.name];
      // Array fields must round-trip as arrays (server zod defaults would otherwise wipe them on save).
      initial[f.name] =
        f.type === 'lines' || f.type === 'photoItems' ? (Array.isArray(v) ? v : []) : (v ?? '');
    }
    setEditingId(item._id);
    setForm(initial);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = {};
      for (const f of schema.fields) {
        let v = form[f.name];
        if (f.type === 'lookup' && typeof v === 'object' && v?._id) v = v._id;
        if (f.type === 'lookup' && (v === '' || v === undefined)) v = null;
        if ((f.type === 'lines' || f.type === 'photoItems') && !Array.isArray(v)) v = [];
        payload[f.name] = v;
      }

      if (editingId) {
        await apiRequest(`/api/admin/collections/${resource}/${editingId}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest(`/api/admin/collections/${resource}`, { method: 'POST', body: payload });
      }
      setModalOpen(false);
      await fetchItems();
    } catch (err) {
      setFormError(err.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (item) => {
    const visField = schema.visibilityField || 'isVisible';
    try {
      await apiRequest(`/api/admin/collections/${resource}/${item._id}/visibility`, {
        method: 'PATCH',
        body: { visible: !item[visField] }
      });
      await fetchItems();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Delete this record permanently? This action will be recorded in the audit log.')) return;
    try {
      await apiRequest(`/api/admin/collections/${resource}/${item._id}`, { method: 'DELETE' });
      await fetchItems();
    } catch (err) {
      setError(err.message);
    }
  };

  const visField = schema.visibilityField || 'isVisible';

  return (
    <div className="flex flex-col gap-5">
      <SEOHead title={`Admin — ${schema.label}`} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            {schema.readOnlyVisitor ? 'VISITOR SUBMISSIONS' : 'COLLECTION (MANY)'}
          </span>
          <h1 className="font-display text-3xl text-[var(--text-primary)]">
            {schema.label} ({items.length})
          </h1>
          {schema.extraNote && <p className="text-xs text-[var(--text-muted)] mt-1">{schema.extraNote}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter records..."
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          {canCreate && (
            <button type="button" onClick={openCreate} className="jdwa-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
              <Plus className="w-4 h-4" /> Add Record
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-rose-500 font-semibold">{error}</p>}

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading records…</p>
      ) : filteredItems.length === 0 ? (
        <div className="jdwa-surface rounded-xl p-8 text-center text-sm text-[var(--text-muted)]">
          No records found.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredItems.map((item) => {
            const titleVal = getNestedValue(item, schema.summaryField) || item._id;
            const badgeVal = getNestedValue(item, schema.badgeField);
            const isShown = item[visField] !== false;
            return (
              <div
                key={item._id}
                className={`jdwa-surface rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  !isShown ? 'opacity-65' : ''
                }`}
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {badgeVal !== undefined && badgeVal !== '' && (
                      <span className="px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold uppercase text-[var(--accent)]">
                        {String(badgeVal)}
                      </span>
                    )}
                    {!isShown && (
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-xs font-bold uppercase text-amber-400">
                        Hidden
                      </span>
                    )}
                    {resource === 'athletes' && (
                      <span className="text-xs text-[var(--text-muted)]">
                        Age (1 Jan): {item.calculatedAge ?? 'DOB missing'} • Consent: {item.publishConsent ? 'Yes' : 'No'}
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-[var(--text-primary)] truncate">{String(titleVal)}</h2>
                  {resource === 'messages' && (
                    <p className="text-xs text-[var(--text-muted)]">
                      {item.email} {item.phone ? `• ${item.phone}` : ''} — {item.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="jdwa-btn-outline inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  )}
                  {schema.readOnlyVisitor && (
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="jdwa-btn-outline inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect
                    </button>
                  )}
                  {canHide && (
                    <button
                      type="button"
                      onClick={() => toggleVisibility(item)}
                      className="jdwa-btn-outline inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs"
                    >
                      {isShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {isShown ? 'Hide' : 'Show'}
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs border border-rose-500/40 text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow={schema.label}
        title={schema.readOnlyVisitor ? 'Enquiry Details' : editingId ? 'Edit Record' : 'Create Record'}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-3.5">
          {schema.fields.map((field) => (
            <FieldInput
              key={field.name}
              field={field}
              value={form[field.name]}
              disabled={schema.readOnlyVisitor || (!editingId && !canCreate) || (editingId && !canEdit)}
              lookups={lookups}
              onChange={(val) => setForm((prev) => ({ ...prev, [field.name]: val }))}
            />
          ))}
          {formError && <p className="text-xs font-semibold text-rose-500">{formError}</p>}
          {!schema.readOnlyVisitor && (
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="jdwa-btn-outline px-4 py-2 rounded-lg text-sm">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="jdwa-btn-primary px-5 py-2 rounded-lg text-sm">
                {saving ? 'Saving…' : 'Save Record'}
              </button>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
