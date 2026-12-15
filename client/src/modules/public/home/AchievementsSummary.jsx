import { Medal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';

export function AchievementsSummary({ stats, awardsSummary }) {
  return (
    <>
      {/* ACHIEVEMENTS & MEDALS SUMMARY */}
      <section className="jdwa-band py-16 md:py-20 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">03 / EXCELLENCE ON THE MAT</span>
              <h2 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">From practice to podium.</h2>
            </div>
            <Link to="/achievements" className="jdwa-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm">
              <Medal className="w-4 h-4" />
              <span>Explore Achievements &amp; {stats.awardsCount || 0} Awards</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { label: 'Championships', val: stats.participated ?? 0, color: 'text-[var(--accent)]' },
              { label: 'Gold Medals', val: stats.gold ?? 0, color: 'text-[var(--medal-gold)]' },
              { label: 'Silver Medals', val: stats.silver ?? 0, color: 'text-[var(--medal-silver)]' },
              { label: 'Bronze Medals', val: stats.bronze ?? 0, color: 'text-[var(--medal-bronze)]' },
              { label: 'Total Medals', val: stats.totalMedals ?? 0, color: 'text-[var(--text-primary)]' },
            ].map((s, idx) => (
              <div key={s.label} className={`jdwa-surface rounded-xl p-5 text-center ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}>
                <span className={`block font-display text-3xl ${s.color}`}>{s.val}</span>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">{s.label}</span>
              </div>
            ))}
          </div>

          {awardsSummary.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {awardsSummary.map((aw) => (
                <div key={aw._id} className="jdwa-surface-elevated rounded-xl p-4 flex flex-col gap-1">
                  <span className="text-xs font-bold uppercase text-[var(--medal-gold)]">
                    {aw.yearReceived} • {aw.associatedEvent}
                  </span>
                  {aw.isDemo && <DemoLabel />}
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{aw.awardTitle}</h3>
                  <p className="text-sm text-[var(--text-muted)]">Recipient: {aw.recipientName}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
