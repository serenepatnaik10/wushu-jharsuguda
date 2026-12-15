import { useMemo, useState } from 'react';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function AthleteProfiles({ profiles, cfg, onSelectAthlete }) {
  const [medalFilter, setMedalFilter] = useState('All');
  const [champFilter, setChampFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [search, setSearch] = useState('');

  const champNames = useMemo(() => {
    const s = new Set();
    (profiles || []).forEach((p) => {
      (p.championshipHistory || []).forEach((h) => {
        if (h.championshipName) s.add(h.championshipName);
      });
    });
    return ['All', ...Array.from(s).sort()];
  }, [profiles]);

  const yearsList = useMemo(() => {
    const s = new Set();
    (profiles || []).forEach((p) => {
      (p.championshipHistory || []).forEach((h) => {
        if (h.year) s.add(String(h.year));
      });
    });
    return ['All', ...Array.from(s).sort((a, b) => Number(b) - Number(a))];
  }, [profiles]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (profiles || []).filter((p) => {
      const mOk = medalFilter === 'All' || p.primaryMedalTier === medalFilter;
      const cOk = champFilter === 'All' || (p.championshipHistory || []).some((h) => h.championshipName === champFilter);
      const yOk = yearFilter === 'All' || (p.championshipHistory || []).some((h) => String(h.year) === yearFilter);
      const qOk = !q || p.name.toLowerCase().includes(q) || p.discipline.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return mOk && cOk && yOk && qOk;
    });
  }, [profiles, medalFilter, champFilter, yearFilter, search]);

  return (
    <>
      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', 'Gold', 'Silver', 'Bronze'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMedalFilter(m)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                medalFilter === m ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {m === 'All' ? 'All Winners' : `${m} Winners`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={cfg.searchPlaceholder || ''}
            className="flex-1 sm:w-56 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
          {cfg.showChampionshipAndYearFilters !== false && (
            <>
              <select
                aria-label="Filter by championship"
                value={champFilter}
                onChange={(e) => setChampFilter(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                {champNames.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Championships' : c}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by year"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                {yearsList.map((y) => (
                  <option key={y} value={y}>
                    {y === 'All' ? 'All Years' : y}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      </div>

      {filteredProfiles.length === 0 ? (
        <div className="jdwa-surface rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <p className="text-base font-bold text-[var(--text-primary)]">No matching medal winners found.</p>
          <button
            type="button"
            onClick={() => {
              setMedalFilter('All');
              setChampFilter('All');
              setYearFilter('All');
              setSearch('');
            }}
            className="jdwa-btn-primary px-4 py-2 rounded-lg text-sm"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProfiles.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectAthlete(p)}
              className="jdwa-surface rounded-xl p-5 text-left flex flex-col gap-3 hover:border-[var(--border-strong)] transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={safeUrl(p.photo) || '/images/photos/shaolin-school.jpg'}
                    alt={p.photoAlt || p.name}
                    loading="lazy"
                    decoding="async"
                    width={48}
                    height={48}
                    className="w-12 h-12 rounded-full object-contain bg-[var(--bg-band)] border-2 border-[var(--accent)] shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[var(--text-primary)] truncate">{p.name}</h3>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {p.discipline} • {p.category}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold uppercase text-[var(--accent)] shrink-0">{p.primaryMedalTier}</span>
              </div>
              {p.isDemo && <DemoLabel />}
              <p className="text-xs text-[var(--text-muted)] flex-1 line-clamp-2">{p.achievementStory}</p>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs font-semibold">
                <span className="text-[var(--accent)]">
                  G:{p.medalCounts.gold} • S:{p.medalCounts.silver} • B:{p.medalCounts.bronze} (Total: {p.medalCounts.total})
                </span>
                <span className="text-[var(--text-primary)]">View profile →</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
