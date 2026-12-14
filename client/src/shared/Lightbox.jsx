import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import { Modal } from './Modal.jsx';
import { safeUrl } from './safeUrl.js';

export function Lightbox({ item, items = [], onSelect, onClose }) {
  const [zoomed, setZoomed] = useState(false);

  if (!item) return null;
  const idx = items.findIndex((i) => i.src === item.src && i.title === item.title);
  const canNavigate = items.length > 1 && idx !== -1;

  const step = (delta) => {
    if (!canNavigate) return;
    const nextIdx = (idx + delta + items.length) % items.length;
    setZoomed(false);
    onSelect(items[nextIdx]);
  };

  return (
    <Modal open={Boolean(item)} onClose={onClose} eyebrow="PHOTOGRAPH VIEWER" title={item.title} maxWidth="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {canNavigate && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                className="jdwa-btn-outline inline-flex items-center gap-1 px-3 py-1.5 rounded text-sm"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                className="jdwa-btn-outline inline-flex items-center gap-1 px-3 py-1.5 rounded text-sm"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          className="jdwa-btn-outline inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-sm"
        >
          {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          {zoomed ? 'Reset Zoom' : 'Zoom'}
        </button>
      </div>
      <div className="overflow-auto rounded-lg border border-[var(--border-subtle)] bg-black/20">
        <img
          src={safeUrl(item.src) || '/images/podium.svg'}
          alt={item.alt || item.title}
          className={`w-full max-h-[58vh] object-contain transition-transform duration-200 ${zoomed ? 'scale-125 cursor-zoom-out' : 'cursor-zoom-in'}`}
          onClick={() => setZoomed((z) => !z)}
        />
      </div>
      {item.description && <p className="text-sm text-[var(--text-muted)]">{item.description}</p>}
    </Modal>
  );
}
