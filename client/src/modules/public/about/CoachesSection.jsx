import { DemoLabel } from '../../../shared/DemoLabel.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function CoachesSection({ coaches, onSelectCoach }) {
  return (
    <>
      {/* Coaches */}
      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">COACHING PANEL</span>
            <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1">Certified Coaches ({coaches.length})</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {coaches.map((c) => (
              <button
                key={c._id}
                type="button"
                onClick={() => onSelectCoach(c)}
                className="jdwa-surface rounded-xl p-5 text-left flex items-center gap-4 hover:border-[var(--border-strong)] transition-colors"
              >
                <img
                  src={safeUrl(c.coachPhoto) || '/images/photos/street-wushu.jpg'}
                  alt={c.coachPhotoAlt || c.coachName}
                  loading="lazy"
                  decoding="async"
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-full object-contain bg-[var(--bg-band)] border-2 border-[var(--accent)] shrink-0"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">{c.designation}</span>
                  {c.isDemo && <DemoLabel />}
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{c.coachName}</h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {c.coachingExperience} • {c.assignedTrainingCentre}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
