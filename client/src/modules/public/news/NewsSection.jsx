import { useMemo, useState } from 'react';
import { NewsFilters } from './NewsFilters.jsx';
import { NewsList } from './NewsList.jsx';

export function NewsSection({ articles }) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (articles || []).filter((a) => {
      const catOk = category === 'All' || a.category === category;
      const qOk = !q || a.title.toLowerCase().includes(q) || a.shortSummary.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [articles, category, search]);

  return (
    <section className="py-16 border-b border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        <NewsFilters search={search} onSearchChange={setSearch} category={category} onCategoryChange={setCategory} />
        <NewsList articles={filteredArticles} />
      </div>
    </section>
  );
}
