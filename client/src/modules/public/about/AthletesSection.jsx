import { ShieldCheck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function AthletesSection({ athletes, ageReferenceYear, athleteCategories = [] }) {
  const [athleteCat, setAthleteCat] = useState('All');
  const [athleteSearch, setAthleteSearch] = useState('');

  const filteredAthletes = useMemo(() => {
    if (!athletes) return [];
    const q = athleteSearch.trim().toLowerCase();
    return athletes.filter((a) => {
      const catOk = athleteCat === 'All' || a.computedCategory === athleteCat;
      const qOk = !q || a.fullName.toLowerCase().includes(q) || a.centreName.toLowerCase().includes(q) || a.primaryDiscipline.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [athletes, athleteCat, athleteSearch]);

  const categories = ['All', ...athleteCategories.map((c) => (typeof c === 'string' ? c : c.value || c.label)).filter(Boolean)];

  return (
    <>
      {/* Registered Athletes (Privacy-Preserving Public View) */}
      <section className="jdwa-band py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">DISTRICT SQUAD REGISTRY</span>
              <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1 inline-flex items-center gap-2">
                <Users className="w-7 h-7 text-[var(--accent)]" />
                <span>Registered Athletes ({athletes.length})</span>
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-1 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
                <span>Categories calculated as of 1 Jan {ageReferenceYear}. Dates of birth and private details are protected and hidden from public view.</span>
              </p>
            </div>
            <input
              type="search"
              value={athleteSearch}
              onChange={(e) => setAthleteSearch(e.target.value)}
              placeholder="Search athlete, discipline, or centre..."
              className="w-full sm:w-72 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const count = cat === 'All' ? athletes.length : athletes.filter((a) => a.computedCategory === cat).length;
              const active = athleteCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAthleteCat(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    active ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAthletes.map((a) => (
              <div key={a.id} className="jdwa-surface rounded-xl p-4 flex items-center gap-3.5">
                <img
                  src={safeUrl(a.athletePhoto) || '/images/photos/shaolin-school.jpg'}
                  alt={a.athletePhotoAlt || a.fullName}
                  loading="lazy"
                  decoding="async"
                  width={56}
                  height={56}
                  className="w-14 h-14 rounded-full object-contain bg-[var(--bg-band)] border border-[var(--accent)] shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">{a.computedCategory}</span>
                  {a.isDemo && <DemoLabel />}
                  <h3 className="text-base font-bold text-[var(--text-primary)] truncate">{a.fullName}</h3>
                  <p className="text-xs text-[var(--text-muted)] truncate">{a.primaryDiscipline}</p>
                  <p className="text-xs text-[var(--text-muted)] truncate">{a.centreName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
