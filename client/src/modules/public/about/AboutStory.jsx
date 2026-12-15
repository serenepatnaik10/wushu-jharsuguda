import { safeUrl } from '../../../shared/safeUrl.js';

export function AboutStory({ about, openLightbox }) {
  return (
    <>
      {/* Story & Objectives */}
      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">ABOUT THE ASSOCIATION</span>
              <h1 className="font-display text-3xl sm:text-4xl text-[var(--accent)]">{about.sectionHeading}</h1>
              <p className="font-editorial text-lg text-[var(--text-primary)]">{about.leadStatement}</p>
            </div>
            <div className="lg:col-span-7 flex flex-col gap-5">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">OUR HISTORY</h2>
                <p className="text-sm text-[var(--text-muted)]">{about.ourHistory}</p>
              </div>
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">VISION &amp; MISSION</h2>
                <p className="text-sm text-[var(--text-muted)]">{about.visionAndMission}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[about.objective01, about.objective02, about.objective03].filter(Boolean).map((obj, idx) => (
                  <div key={idx} className="jdwa-surface rounded-xl p-4">
                    <span className="text-xs font-bold text-[var(--accent)]">0{idx + 1}</span>
                    <p className="text-sm font-semibold text-[var(--text-primary)] mt-1">{obj}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {about.showcasePhotographs?.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {about.showcasePhotographs.map((p, idx) => (
                <button
                  key={p.title || idx}
                  type="button"
                  onClick={() => openLightbox({ src: p.url, title: p.title, description: p.description, alt: p.alt })}
                  className="jdwa-surface rounded-xl overflow-hidden text-left group"
                >
                  <img
                    src={safeUrl(p.url) || '/images/photos/training-floor.jpg'}
                    alt={p.alt || p.title}
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={352}
                    className="w-full h-44 object-cover group-hover:scale-[1.02] transition-transform"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
