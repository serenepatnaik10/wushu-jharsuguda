import { ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getFaqs } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { DemoLabel } from '../../shared/DemoLabel.jsx';
import { safeUrl } from '../../shared/safeUrl.js';
import { useAsyncData } from '../../shared/useAsyncData.js';

const FAQ_CATS = [
  'All',
  'Introduction & History',
  'Styles & Techniques',
  'Training, Safety & Equipment',
  'Competitions & Rules',
  'Achievements'
];

export function FaqsPage() {
  const { openLightbox } = useOutletContext();
  const { data, loading, error, retry } = useAsyncData(getFaqs, []);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.faqs || []).filter((f) => {
      const catOk = category === 'All' || f.category === category;
      const qOk =
        !q ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [data, category, search]);

  if (loading || error) {
    return (
      <LoadState
        loading={loading}
        error={error}
        retry={retry}
        loadingMessage="Loading FAQs…"
        errorMessage="Unable to load FAQs. Please try again."
        className="max-w-5xl mx-auto px-4 py-16 text-sm text-[var(--text-muted)]"
      />
    );
  }

  return (
    <div>
      <SEOHead title="FAQs" description="Frequently asked questions about Wushu training, Taolu, Sanda, safety gear, age categories, and competitions in Jharsuguda." />

      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">YOUR QUESTIONS, ANSWERED</span>
            <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">Curious About Wushu?</h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Start with the basics. For centre-specific guidance, get in touch with a coach.
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions about Wushu, rules, safety, training..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
          />

          <div className="flex flex-wrap gap-2">
            {FAQ_CATS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  category === cat
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {cat === 'All' ? 'All Categories' : cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {filteredFaqs.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No matching questions found.</p>
            ) : (
              filteredFaqs.map((f, idx) => (
                <details key={f._id} open={idx === 0} className="jdwa-surface rounded-xl px-5 py-4 group">
                  <summary className="flex items-center justify-between cursor-pointer list-none gap-3 font-semibold text-base text-[var(--text-primary)]">
                    <span>{f.question}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {f.isDemo && <DemoLabel />}
                      <span className="hidden sm:inline text-xs font-bold uppercase text-[var(--accent)]">{f.category}</span>
                      <ChevronDown className="w-4 h-4 text-[var(--accent)] transition-transform group-open:rotate-180" />
                    </div>
                  </summary>
                  <p className="pt-3 text-sm text-[var(--text-muted)]">{f.answer}</p>
                </details>
              ))
            )}
          </div>

          {data?.albums?.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              {data.albums.map((alb) => (
                <button
                  key={alb._id}
                  type="button"
                  onClick={() => openLightbox({ src: alb.photograph, title: alb.title, description: alb.description, alt: alb.altText })}
                  className="jdwa-surface rounded-xl overflow-hidden text-left group"
                >
                  <img
                    src={safeUrl(alb.photograph) || '/images/podium.svg'}
                    alt={alb.altText}
                    loading="lazy"
                    className="w-full h-40 object-cover group-hover:scale-[1.02] transition-transform"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
