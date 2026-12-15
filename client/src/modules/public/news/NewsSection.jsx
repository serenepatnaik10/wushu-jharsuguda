import { Calendar as CalendarIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar } from './Calendar.jsx';
import { NewsFilters } from './NewsFilters.jsx';
import { NewsList } from './NewsList.jsx';

export function NewsSection({ articles, fixedEvents, showCalendar, tab, onTabChange }) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = tab ?? (searchParams.get('tab') === 'calendar' ? 'calendar' : 'news');
  const viewMode = urlTab === 'calendar' && showCalendar ? 'calendar' : 'news';
  const handleTabChange = (nextTab) => {
    if (onTabChange) onTabChange(nextTab);
    else setSearchParams(nextTab === 'calendar' ? { tab: 'calendar' } : {});
  };

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (articles || []).filter((a) => {
      const catOk = category === 'All' || a.category === category;
      const qOk = !q || a.title.toLowerCase().includes(q) || a.shortSummary.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [articles, category, search]);

  if (!showCalendar) {
    return (
      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <NewsFilters search={search} onSearchChange={setSearch} category={category} onCategoryChange={setCategory} />
          <NewsList articles={filteredArticles} />
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 border-b border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">FROM THE COMMUNITY</span>
            <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">The latest from the mat.</h1>
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full sm:w-72 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => handleTabChange('news')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold ${
                viewMode === 'news' ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--text-primary)]'
              }`}
            >
              News
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('calendar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold ${
                viewMode === 'calendar' ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--text-primary)]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" /> Calendar
            </button>
          </div>

          {viewMode === 'news' && (
            <div className="flex flex-wrap gap-2">
              {['All', 'Training', 'Association', 'Achievements', 'Championships'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                    category === cat ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {viewMode === 'news' ? <NewsList articles={filteredArticles} /> : <Calendar fixedEvents={fixedEvents} />}
      </div>
    </section>
  );
}
