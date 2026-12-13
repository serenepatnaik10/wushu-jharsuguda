import { X } from 'lucide-react';
import { useEffect } from 'react';

export function Modal({ open, onClose, eyebrow, title, maxWidth = 'max-w-3xl', children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="jdwa-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`jdwa-surface rounded-xl w-full ${maxWidth} max-h-[88vh] flex flex-col overflow-hidden`}>
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[var(--border-subtle)]">
          <div>
            {eyebrow && (
              <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                {eyebrow}
              </span>
            )}
            {title && (
              <h2 id="jdwa-modal-title" className="text-lg font-bold text-[var(--text-primary)]">
                {title}
              </h2>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg hover:bg-[var(--badge-bg)] text-[var(--accent)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex flex-col gap-4">{children}</div>
      </div>
    </div>
  );
}
