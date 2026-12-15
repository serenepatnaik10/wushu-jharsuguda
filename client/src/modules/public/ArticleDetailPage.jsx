import { ArrowLeft } from 'lucide-react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { getArticle } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { DemoLabel } from '../../shared/DemoLabel.jsx';
import { safeUrl } from '../../shared/safeUrl.js';
import { useAsyncData } from '../../shared/useAsyncData.js';

export function ArticleDetailPage() {
  const { id } = useParams();
  const { openLightbox } = useOutletContext() || {};
  const { data: article, loading, error, retry } = useAsyncData(async () => (await getArticle(id)).article, [id]);

  if (loading || error) {
    return (
      <div>
        <LoadState
          loading={loading}
          error={error}
          retry={retry}
          loadingMessage="Loading article…"
          errorMessage="Unable to load this article. Please try again."
          className="max-w-4xl mx-auto px-4 pt-16 pb-4 text-sm text-[var(--text-muted)]"
        />
        {!loading && (
          <div className="max-w-4xl mx-auto px-4 pb-16">
            <Link to="/news" className="jdwa-btn-outline w-fit px-4 py-2 rounded-lg text-sm inline-block">
              ← Back to News
            </Link>
          </div>
        )}
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 flex flex-col gap-4">
        <p className="text-base font-semibold">Article not found.</p>
        <Link to="/news" className="jdwa-btn-outline w-fit px-4 py-2 rounded-lg text-sm">
          ← Back to News
        </Link>
      </div>
    );
  }

  const paragraphs = (article.fullArticleBody || article.shortSummary || '').split(/\n\s*\n/).filter(Boolean);

  return (
    <article className="py-14">
      <SEOHead title={article.title} description={article.shortSummary} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
        <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to News
        </Link>
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            {article.category} • {article.displayMonthYear} • {article.authorSourceLabel}
          </span>
          {article.isDemo && <DemoLabel />}
          <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)]">{article.title}</h1>
          <p className="font-editorial text-lg text-[var(--text-muted)]">{article.shortSummary}</p>
        </div>
        <img
          src={safeUrl(article.coverPhoto) || '/images/photos/manilajf9831-06.jpg'}
          alt={article.coverPhotoAlt || article.title}
          loading="eager"
          width={1200}
          height={560}
          className="w-full max-h-[420px] object-contain bg-[var(--bg-band)] rounded-xl border border-[var(--border-subtle)]"
        />
        <div className="flex flex-col gap-4 text-base text-[var(--text-primary)] leading-relaxed">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        {article.additionalPhotos?.length > 0 && (
          <div className="flex flex-col gap-3 pt-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Additional Photographs</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {article.additionalPhotos.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    openLightbox?.(
                      { src, title: article.title, description: article.shortSummary, alt: `${article.title} — photo ${idx + 1}` },
                      article.additionalPhotos.map((s, i) => ({
                        src: s,
                        title: article.title,
                        description: article.shortSummary,
                        alt: `${article.title} — photo ${i + 1}`,
                      })),
                    )
                  }
                  className="rounded-xl overflow-hidden border border-[var(--border-subtle)] group text-left"
                >
                  <img
                    src={safeUrl(src) || '/images/photos/manilajf9831-06.jpg'}
                    alt={`${article.title} — photo ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={470}
                    className="w-full h-56 object-contain bg-[var(--bg-band)] transition-transform"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
