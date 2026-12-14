import { Award as AwardIcon, Trophy } from 'lucide-react';

export function AchievementStats({ cfg, stats, championships, awards, onOpenChampionships, onOpenAwards }) {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">ATHLETE ACHIEVEMENTS</span>
          {cfg.statisticsHeading && <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">{cfg.statisticsHeading}</h1>}
          {cfg.introductoryText && <p className="text-sm text-[var(--text-muted)] mt-1">{cfg.introductoryText}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onOpenChampionships} className="jdwa-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
            <Trophy className="w-4 h-4" /> Championships ({championships.length})
          </button>
          <button type="button" onClick={onOpenAwards} className="jdwa-btn-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
            <AwardIcon className="w-4 h-4" /> Explore {awards.length} Awards
          </button>
        </div>
      </div>

      {cfg.showMedalTotalsAndBreakdowns !== false && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: 'Championships', val: stats.participated ?? 0, color: 'text-[var(--accent)]' },
            { label: 'Gold Medals', val: stats.gold ?? 0, color: 'text-[var(--medal-gold)]' },
            { label: 'Silver Medals', val: stats.silver ?? 0, color: 'text-[var(--medal-silver)]' },
            { label: 'Bronze Medals', val: stats.bronze ?? 0, color: 'text-[var(--medal-bronze)]' },
            { label: 'Total Medals', val: stats.totalMedals ?? 0, color: 'text-[var(--text-primary)]' },
          ].map((s, idx) => (
            <div key={s.label} className={`jdwa-surface rounded-xl p-4 text-center ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}>
              <span className={`block font-display text-3xl ${s.color}`}>{s.val}</span>
              <span className="text-xs font-semibold uppercase text-[var(--text-muted)]">{s.label}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
