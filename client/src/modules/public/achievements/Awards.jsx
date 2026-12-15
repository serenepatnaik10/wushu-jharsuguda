import { useState } from 'react';
import { Modal } from '../../../shared/Modal.jsx';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';

export function Awards({ awards, hubOpen, onCloseHub }) {
  const [selectedAward, setSelectedAward] = useState(null);
  return (
    <>
      {/* Awards Hub & Detail */}
      <Modal open={hubOpen && !selectedAward} onClose={onCloseHub} eyebrow="HONOURS & AWARDS" title={`Awards (${awards.length})`}>
        <div className="flex flex-col gap-3">
          {awards.map((a) => (
            <button
              key={a._id}
              type="button"
              onClick={() => setSelectedAward(a)}
              className="p-4 rounded-xl bg-[var(--bg-band)] border border-[var(--border-subtle)] text-left flex flex-col gap-1 hover:border-[var(--border-strong)]"
            >
              <span className="text-xs font-bold uppercase text-[var(--medal-gold)]">
                {a.yearReceived} • {a.associatedEvent}
              </span>
              {a.isDemo && <DemoLabel />}
              <h3 className="text-base font-bold text-[var(--text-primary)]">{a.awardTitle}</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Recipient: {a.recipientName} ({a.categoryRole})
              </p>
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={Boolean(selectedAward)} onClose={() => setSelectedAward(null)} eyebrow={selectedAward?.associatedEvent} title={selectedAward?.awardTitle}>
        {selectedAward && (
          <div className="flex flex-col gap-3">
            <button type="button" onClick={() => setSelectedAward(null)} className="text-xs font-semibold text-[var(--accent)] w-fit hover:underline">
              ← Back to Awards
            </button>
            <p className="text-sm">
              <strong>Recipient:</strong> {selectedAward.recipientName}
            </p>
            <p className="text-sm">
              <strong>Category / Role:</strong> {selectedAward.categoryRole}
            </p>
            <p className="text-sm">
              <strong>Year:</strong> {selectedAward.yearReceived}
            </p>
            <p className="text-sm text-[var(--text-muted)]">{selectedAward.awardDescription}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
