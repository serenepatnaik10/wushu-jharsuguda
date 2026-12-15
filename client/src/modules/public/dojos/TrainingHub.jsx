import { useMemo, useState } from 'react';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function TrainingHub({ hub, summary, sessions, onSelectSession }) {
  const [sessionFilter, setSessionFilter] = useState('All');

  const filteredSessions = useMemo(() => {
    return (sessions || []).filter((s) => sessionFilter === 'All' || s.status === sessionFilter);
  }, [sessions, sessionFilter]);

  return (
    <>
      {/* Training Hub Summary & Sessions */}
      <section className="jdwa-band py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">TRAINING HUB &amp; SCHEDULES</span>
            {hub.panelHeading && <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1">{hub.panelHeading}</h2>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Active Centres', val: summary.centresCount ?? 0 },
              { label: 'Completed Sessions', val: summary.completedSessionsCount ?? 0 },
              { label: 'Upcoming Sessions', val: summary.upcomingSessionsCount ?? 0 },
              { label: 'Registered Trainees', val: summary.registeredTraineesCount ?? 0 },
            ].map((item) => (
              <div key={item.label} className="jdwa-surface rounded-xl p-4 text-center">
                <span className="block font-display text-2xl text-[var(--accent)]">{item.val}</span>
                <span className="text-xs font-semibold uppercase text-[var(--text-muted)]">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="jdwa-surface rounded-xl p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">WEEKLY SCHEDULE</h3>
              <p className="text-sm text-[var(--text-primary)]">{hub.weeklySchedule}</p>
            </div>
            <div className="jdwa-surface rounded-xl p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">MONTHLY SCHEDULE &amp; COACHES</h3>
              <p className="text-sm text-[var(--text-primary)]">{hub.monthlyScheduleAndCoaches}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <h3 className="text-xl font-bold text-[var(--text-primary)]">Training Sessions</h3>
            <div className="flex gap-2">
              {['All', 'Upcoming', 'Completed'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSessionFilter(st)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                    sessionFilter === st ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredSessions.map((s) => (
              <button
                key={s._id}
                type="button"
                onClick={() => onSelectSession(s)}
                className="jdwa-surface rounded-xl p-4 text-left flex flex-col sm:flex-row gap-4 items-center hover:border-[var(--border-strong)] transition-colors"
              >
                <img
                  src={safeUrl(s.sessionPhoto) || '/images/photos/manilajf9831-06.jpg'}
                  alt={s.sessionPhotoAlt || s.title}
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={400}
                  className="w-full sm:w-32 h-24 object-contain bg-[var(--bg-band)] rounded-lg shrink-0"
                />
                <div className="flex flex-col gap-1 flex-1">
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">
                    {s.status} • {new Date(s.sessionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} • {s.timeWindow}
                  </span>
                  <h4 className="text-base font-bold text-[var(--text-primary)]">{s.title}</h4>
                  {s.isDemo && <DemoLabel />}
                  <p className="text-xs text-[var(--text-muted)]">
                    {s.academyName} • {s.assignedCoach} • {s.participatingTrainees} Trainees
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
