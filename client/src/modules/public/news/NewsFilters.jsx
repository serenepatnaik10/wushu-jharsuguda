export function NewsFilters({ search, onSearchChange, category, onCategoryChange }) {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">FROM THE COMMUNITY</span>
          <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">The latest from the mat.</h1>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search articles..."
          className="w-full sm:w-72 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Training', 'Association', 'Achievements', 'Championships'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onCategoryChange(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
              category === cat ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
    </>
  );
}
