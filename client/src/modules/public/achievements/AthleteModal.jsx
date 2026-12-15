import { ExternalLink } from 'lucide-react';
import { Modal } from '../../../shared/Modal.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function AthleteModal({ athlete, onClose, openLightbox }) {
  return (
    <>
      {/* Athlete Profile Modal */}
      <Modal open={Boolean(athlete)} onClose={onClose} eyebrow="ATHLETE ACHIEVEMENT PROFILE" title={athlete?.name}>
        {athlete && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <img
                loading="lazy"
                decoding="async"
                width={80}
                height={80}
                src={safeUrl(athlete.photo) || '/images/photos/shaolin-school.jpg'}
                alt={athlete.name}
                className="w-20 h-20 rounded-full object-contain bg-[var(--bg-band)] border-2 border-[var(--accent)]"
              />
              <div>
                <p className="text-xs font-bold uppercase text-[var(--accent)]">
                  {athlete.discipline} • {athlete.category}
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  Active Years: {athlete.activeAchievementYears} • {athlete.centreName}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Gold', v: athlete.medalCounts.gold },
                { label: 'Silver', v: athlete.medalCounts.silver },
                { label: 'Bronze', v: athlete.medalCounts.bronze },
                { label: 'Total', v: athlete.medalCounts.total },
              ].map((m) => (
                <div key={m.label} className="p-2.5 rounded-lg bg-[var(--bg-band)]">
                  <span className="block font-display text-xl text-[var(--accent)]">{m.v}</span>
                  <span className="text-xs uppercase text-[var(--text-muted)]">{m.label}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-[var(--text-muted)]">{athlete.achievementStory}</p>
            {athlete.awardsReceived?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-[var(--accent)] mb-2">Awards Received</h3>
                <ul className="flex flex-col gap-1 text-sm text-[var(--text-muted)] list-disc pl-5">
                  {athlete.awardsReceived.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
            {athlete.additionalPhotos?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-[var(--accent)] mb-2">Additional Photographs</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {athlete.additionalPhotos.map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        openLightbox(
                          { src, title: athlete.name, description: athlete.achievementStory, alt: athlete.name },
                          athlete.additionalPhotos.map((s) => ({
                            src: s,
                            title: athlete.name,
                            description: athlete.achievementStory,
                            alt: athlete.name,
                          })),
                        )
                      }
                      className="rounded-lg overflow-hidden border border-[var(--border-subtle)] group text-left"
                    >
                      <img
                        src={safeUrl(src) || '/images/photos/manilajf9831-07.jpg'}
                        alt={`${athlete.name} — achievement photograph ${i + 1}`}
                        loading="lazy"
                        decoding="async"
                        width={800}
                        height={300}
                        className="w-full h-28 object-contain bg-[var(--bg-band)] transition-transform"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {athlete.certificateProofImage && (
              <div>
                <h3 className="text-xs font-bold uppercase text-[var(--accent)] mb-2">Certificate Proof</h3>
                <button
                  type="button"
                  onClick={() =>
                    openLightbox({
                      src: athlete.certificateProofImage,
                      title: 'Certificate proof',
                      description: athlete.achievementStory,
                      alt: 'Certificate proof image',
                    })
                  }
                  className="rounded-lg overflow-hidden border border-[var(--border-subtle)] group text-left"
                >
                  <img
                    src={safeUrl(athlete.certificateProofImage) || undefined}
                    alt="Certificate proof"
                    loading="lazy"
                    decoding="async"
                    width={1200}
                    height={675}
                    className="w-full max-h-64 object-contain bg-[var(--bg-band)] transition-transform"
                  />
                </button>
              </div>
            )}
            {athlete.relatedMediaLink && (
              <p className="text-sm">
                <strong>Related media:</strong>{' '}
                <a
                  href={safeUrl(athlete.relatedMediaLink) || undefined}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--accent)] font-semibold hover:underline break-all"
                >
                  <span>{athlete.relatedMediaLink}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </p>
            )}
            <div>
              <h3 className="text-xs font-bold uppercase text-[var(--accent)] mb-2">Championship Medal History</h3>
              <div className="flex flex-col gap-2">
                {athlete.championshipHistory.map((h) => (
                  <div key={h.id} className="p-3 rounded-lg bg-[var(--bg-band)] flex items-center justify-between gap-2 text-sm">
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{h.championshipName}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {h.event} • {h.year}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold uppercase text-[var(--accent)]">{h.medal}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
