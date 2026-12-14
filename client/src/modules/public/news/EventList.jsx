import { DemoLabel } from '../../../shared/DemoLabel.jsx';

export function EventList({ events }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {events.map((ev) => (
        <article key={ev.id} className="jdwa-surface rounded-xl p-5 flex flex-col gap-2">
          <span className="w-fit px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold uppercase text-[var(--accent)]">
            {ev.status} • {ev.category}
          </span>
          {ev.isDemo && <DemoLabel />}
          <h3 className="text-base font-bold text-[var(--text-primary)]">{ev.title}</h3>
          <p className="text-xs font-semibold text-[var(--accent)]">
            {ev.displayDate} • {ev.time}
          </p>
          <p className="text-xs text-[var(--text-muted)]">{ev.venue}</p>
          <p className="text-sm text-[var(--text-muted)] flex-1">{ev.desc}</p>
        </article>
      ))}
    </div>
  );
}
