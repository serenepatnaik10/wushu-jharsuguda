import { useState } from 'react';
import { Modal } from '../../../shared/Modal.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function Championships({ championships, hubOpen, onCloseHub }) {
  const [selectedChamp, setSelectedChamp] = useState(null);
  return (
    <>
      {/* Championships Hub & Detail Modals */}
      <Modal open={hubOpen && !selectedChamp} onClose={onCloseHub} eyebrow="CHAMPIONSHIPS HUB" title={`Championships (${championships.length})`}>
        <div className="flex flex-col gap-3">
          {championships.map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => setSelectedChamp(c)}
              className="p-4 rounded-xl bg-[var(--bg-band)] border border-[var(--border-subtle)] text-left flex flex-col sm:flex-row items-center gap-4 hover:border-[var(--border-strong)]"
            >
              <img
                loading="lazy"
                decoding="async"
                width={800}
                height={400}
                src={safeUrl(c.championshipPhoto) || '/images/photos/manilajf9831-07.jpg'}
                alt={c.name}
                className="w-full sm:w-28 h-20 object-contain bg-[var(--bg-band)] rounded-lg shrink-0"
              />
              <div className="flex-1">
                <span className="text-xs font-bold uppercase text-[var(--accent)]">
                  {c.associationRole} • {c.championshipDates}
                </span>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{c.name}</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {c.venue}, {c.cityState}
                </p>
              </div>
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={Boolean(selectedChamp)} onClose={() => setSelectedChamp(null)} eyebrow={selectedChamp?.associationRole} title={selectedChamp?.name}>
        {selectedChamp && (
          <div className="flex flex-col gap-4">
            <button type="button" onClick={() => setSelectedChamp(null)} className="text-xs font-semibold text-[var(--accent)] w-fit hover:underline">
              ← Back to Championships
            </button>
            <img
              loading="eager"
              width={1200}
              height={356}
              src={safeUrl(selectedChamp.championshipPhoto) || '/images/photos/manilajf9831-07.jpg'}
              alt={selectedChamp.name}
              className="w-full h-52 object-contain bg-[var(--bg-band)] rounded-lg"
            />
            <p className="text-sm text-[var(--text-muted)]">{selectedChamp.overviewDescription}</p>
            <p className="text-sm font-semibold text-[var(--accent)]">{selectedChamp.eventHighlights}</p>
            {selectedChamp.participatingResults?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-[var(--accent)] mb-1">Participating Athletes &amp; Results</h3>
                <ul className="flex flex-col gap-1 text-sm text-[var(--text-muted)] list-disc pl-5">
                  {selectedChamp.participatingResults.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
