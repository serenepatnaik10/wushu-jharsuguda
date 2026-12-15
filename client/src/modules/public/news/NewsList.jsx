import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function NewsList({ articles }) {
  return (
    <>
      {articles.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">No matching articles found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((art) => (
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
                <h2 className="text-lg font-bold text-[var(--text-primary)]">{art.title}</h2>
                <p className="text-sm text-[var(--text-muted)] flex-1">{art.shortSummary}</p>
                <Link to={`/news/${art._id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline pt-2">
                  <span>Read full article</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
