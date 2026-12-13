import { Plus, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { useAuth } from '../../shared/AuthContext.jsx';

function PhotoItemsInput({ field, value, onChange, disabled }) {
  const { hasPermission } = useAuth();
  const [uploadingIdx, setUploadingIdx] = useState(-1);
  const items = Array.isArray(value) ? value : [];
  const baseCls =
    'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)] disabled:opacity-60';

  const patch = (idx, key, val) =>
    onChange(items.map((it, i) => (i === idx ? { ...it, [key]: val } : it)));

  const handleUpload = async (e, idx) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'cms');
      const uploaded = await apiRequest('/api/admin/upload', { method: 'POST', body: fd, isFormData: true });
      patch(idx, 'url', uploaded.url);
    } catch {
      // Upload errors surface via the parent form save path; keep URL editable manually.
    } finally {
      setUploadingIdx(-1);
    }
  };

  return (
    <span className="flex flex-col gap-2">
      <span className="text-xs font-semibold text-[var(--text-primary)]">{field.label}</span>
      {items.map((item, idx) => (
        <span key={idx} className="flex flex-col gap-1.5 rounded-lg border border-[var(--border-subtle)] p-3">
          <span className="flex gap-2">
            <input
              type="text"
              disabled={disabled}
              value={item.url || ''}
              onChange={(e) => patch(idx, 'url', e.target.value)}
              placeholder="Image URL (/images/... or https://...)"
              className={baseCls}
            />
            {!disabled && hasPermission('media.upload') && (
              <label className="jdwa-btn-outline inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingIdx === idx ? 'Uploading…' : 'Upload'}</span>
                <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => handleUpload(e, idx)} />
              </label>
            )}
            {!disabled && (
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                aria-label={`Remove photo ${idx + 1}`}
                className="inline-flex items-center px-2.5 rounded-lg border border-rose-500/40 text-rose-500 text-xs shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </span>
          <span className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            <input type="text" disabled={disabled} value={item.title || ''} onChange={(e) => patch(idx, 'title', e.target.value)} placeholder="Title" className={baseCls} />
            <input type="text" disabled={disabled} value={item.alt || ''} onChange={(e) => patch(idx, 'alt', e.target.value)} placeholder="Alt text" className={baseCls} />
            <input type="text" disabled={disabled} value={item.description || ''} onChange={(e) => patch(idx, 'description', e.target.value)} placeholder="Description" className={baseCls} />
          </span>
          {item.url && <img src={item.url} alt={item.alt || item.title || 'Preview'} className="h-16 w-24 object-cover rounded border border-[var(--border-subtle)]" />}
        </span>
      ))}
      {!disabled && (
        <button
          type="button"
          onClick={() => onChange([...items, { url: '', title: '', description: '', alt: '' }])}
          className="jdwa-btn-outline inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs w-fit"
        >
          <Plus className="w-3.5 h-3.5" /> Add photograph
        </button>
      )}
    </span>
  );
}

export function FieldInput({ field, value, onChange, disabled = false, lookups = {} }) {
  const { hasPermission } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState('');

  const baseCls =
    'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)] disabled:opacity-60';

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadErr('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'cms');
      const uploaded = await apiRequest('/api/admin/upload', {
        method: 'POST',
        body: fd,
        isFormData: true
      });
      onChange(uploaded.url);
    } catch (err) {
      setUploadErr(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  if (field.type === 'boolean') {
    return (
      <label className="inline-flex items-center gap-2.5 cursor-pointer py-1">
        <input
          type="checkbox"
          checked={Boolean(value)}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="rounded border-[var(--border-strong)]"
        />
        <span className="text-sm font-semibold text-[var(--text-primary)]">{field.label}</span>
      </label>
    );
  }

  if (field.type === 'photoItems') {
    return <PhotoItemsInput field={field} value={value} onChange={onChange} disabled={disabled} />;
  }

  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold text-[var(--text-primary)]">
        {field.label} {field.required && <span className="text-[var(--accent)]">*</span>}
      </span>

      {field.type === 'textarea' && (
        <textarea
          rows={3}
          required={field.required}
          disabled={disabled}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className={baseCls}
        />
      )}

      {field.type === 'lines' && (
        <textarea
          rows={3}
          required={field.required}
          disabled={disabled}
          value={Array.isArray(value) ? value.join('\n') : (value ?? '')}
          onChange={(e) =>
            onChange(
              e.target.value
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
          className={baseCls}
        />
      )}

      {field.type === 'select' && (
        <select
          required={field.required}
          disabled={disabled}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className={baseCls}
        >
          <option value="">Select…</option>
          {(field.options || []).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )}

      {field.type === 'lookup' && (
        <select
          required={field.required}
          disabled={disabled}
          value={typeof value === 'object' && value?._id ? value._id : (value ?? '')}
          onChange={(e) => onChange(e.target.value)}
          className={baseCls}
        >
          <option value="">Select record…</option>
          {(lookups[field.lookupResource] || []).map((item) => (
            <option key={item._id} value={item._id}>
              {item[field.lookupLabel] || item._id}
            </option>
          ))}
        </select>
      )}

      {field.type === 'date' && (
        <input
          type="date"
          required={field.required}
          disabled={disabled}
          value={value ? String(value).slice(0, 10) : ''}
          onChange={(e) => onChange(e.target.value)}
          className={baseCls}
        />
      )}

      {field.type === 'number' && (
        <input
          type="number"
          required={field.required}
          disabled={disabled}
          value={value ?? 0}
          onChange={(e) => onChange(e.target.value)}
          className={baseCls}
        />
      )}

      {field.type === 'image' && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <input
              type="text"
              disabled={disabled}
              value={value ?? ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/... or upload a file"
              className={baseCls}
            />
            {!disabled && hasPermission('media.upload') && (
              <label className="jdwa-btn-outline inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? 'Uploading…' : 'Upload'}</span>
                <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleFileUpload} />
              </label>
            )}
          </div>
          {uploadErr && <span className="text-xs text-rose-500">{uploadErr}</span>}
          {value && (
            <img src={value} alt="Preview" className="h-20 w-32 object-cover rounded border border-[var(--border-subtle)]" />
          )}
        </div>
      )}

      {field.type === 'text' && (
        <input
          type="text"
          required={field.required}
          disabled={disabled}
          placeholder={field.placeholder || ''}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className={baseCls}
        />
      )}
    </label>
  );
}
