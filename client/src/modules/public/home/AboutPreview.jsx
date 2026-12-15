import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AboutPreview({ about }) {
  return (
    <>
      {/* ABOUT PREVIEW */}
      <section className="jdwa-band py-16 md:py-20 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">01 / THE ASSOCIATION</span>
            {about.sectionHeading && <h2 className="font-display text-3xl sm:text-4xl text-[var(--accent)]">{about.sectionHeading}</h2>}
            {about.leadStatement && <p className="font-editorial text-base text-[var(--text-muted)]">{about.leadStatement}</p>}
            <Link to="/about" className="jdwa-btn-outline w-fit inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm mt-2">
              <span>Meet members, coaches &amp; athletes</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-7 lg:border-l border-[var(--border-subtle)] lg:pl-8 flex flex-col gap-5">
            {about.ourHistory && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">OUR HISTORY</h3>
                <p className="text-sm text-[var(--text-muted)]">{about.ourHistory}</p>
              </div>
            )}
            {about.visionAndMission && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">VISION &amp; MISSION</h3>
                <p className="text-sm text-[var(--text-muted)]">{about.visionAndMission}</p>
              </div>
            )}
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {[about.objective01, about.objective02, about.objective03].filter(Boolean).map((obj, idx) => (
                <li key={idx} className="jdwa-surface rounded-lg p-3 text-sm">
                  <span className="block text-xs font-bold text-[var(--accent)] mb-0.5">0{idx + 1}</span>
                  <span className="font-semibold text-[var(--text-primary)]">{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
