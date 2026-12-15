import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function LatestNewsPreview({ latestNews, homeRules = {} }) {
  return (
    <>
      {/* LATEST NEWS PREVIEW */}
      <section className="py-16 md:py-20 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              {homeRules.latestNewsEyebrow && <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">{homeRules.latestNewsEyebrow}</span>}
              {homeRules.latestNewsHeading && <h2 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">{homeRules.latestNewsHeading}</h2>}
            </div>
            {homeRules.latestNewsLinkLabel && (
              <Link to="/news" className="jdwa-btn-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
                <span>{homeRules.latestNewsLinkLabel}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestNews.map((art) => (
              <article key={art._id} className="jdwa-surface rounded-xl overflow-hidden flex flex-col">
                <img
                  src={safeUrl(art.coverPhoto) || '/images/photos/manilajf9831-06.jpg'}
                  alt={art.coverPhotoAlt || art.title}
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={352}
                  className="w-full h-44 object-contain bg-[var(--bg-band)] border-b border-[var(--border-subtle)]"
                />
                <div className="p-5 flex flex-col gap-2 flex-1">
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">
                    {art.category} / {art.displayMonthYear}
                  </span>
                  {art.isDemo && <DemoLabel />}
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">{art.title}</h3>
                  <p className="text-sm text-[var(--text-muted)] flex-1">{art.shortSummary}</p>
                  <Link to={`/news/${art._id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline pt-2">
                    <span>Read article</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
