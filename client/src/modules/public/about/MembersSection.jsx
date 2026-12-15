import { DemoLabel } from '../../../shared/DemoLabel.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function MembersSection({ members, onSelectMember }) {
  return (
    <>
      {/* Association Members */}
      <section id="members" className="jdwa-band py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">ORGANISATION CHART</span>
            <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1">Association Members ({members.length})</h2>
            <p className="text-sm text-[var(--text-muted)]">Click any member card to view their profile and role biography.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {members.map((m) => (
              <button
                key={m._id}
                type="button"
                onClick={() => onSelectMember(m)}
                className="jdwa-surface rounded-xl p-5 flex flex-col items-center text-center gap-2 hover:border-[var(--border-strong)] transition-colors"
              >
                <img
                  src={safeUrl(m.profilePhoto) || '/images/photos/styles-mansuria-kung-fu.jpg'}
                  alt={m.profilePhotoAlt || m.fullName}
                  loading="lazy"
                  decoding="async"
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-full object-contain bg-[var(--bg-band)] border-2 border-[var(--accent)]"
                />
                <span className="text-xs font-bold uppercase text-[var(--accent)]">{m.designation}</span>
                {m.isDemo && <DemoLabel />}
                <h3 className="text-base font-bold text-[var(--text-primary)]">{m.fullName}</h3>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{m.roleBiography}</p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
