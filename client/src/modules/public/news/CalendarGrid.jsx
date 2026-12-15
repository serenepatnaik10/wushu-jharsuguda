import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function CalendarGrid({ filteredEvents, calYear, calMonth, selectedDate, firstWeekday, daysInMonth, selectedDayEvents, setCalMonth, setCalYear, setSelectedDate }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 jdwa-surface rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => {
                if (calMonth === 0) {
                  setCalMonth(11);
                  setCalYear((y) => y - 1);
                } else {
                  setCalMonth((m) => m - 1);
                }
              }}
              className="p-1.5 rounded border border-[var(--border-subtle)]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold text-[var(--accent)] min-w-[140px] text-center">
              {MONTH_NAMES[calMonth]} {calYear}
            </h3>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => {
                if (calMonth === 11) {
                  setCalMonth(0);
                  setCalYear((y) => y + 1);
                } else {
                  setCalMonth((m) => m + 1);
                }
              }}
              className="p-1.5 rounded border border-[var(--border-subtle)]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold uppercase text-[var(--text-muted)]">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`empty-${i}`} className="h-11 rounded bg-[var(--bg-band)]/50" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const d = idx + 1;
            const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const hasEvents = filteredEvents.some((e) => e.date === iso);
            const isSel = selectedDate === iso;
            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedDate(iso)}
                className={`h-11 rounded flex flex-col items-center justify-center text-xs border transition-colors ${
                  isSel ? 'border-2 border-[var(--accent)] bg-[var(--badge-bg)] font-bold text-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                <span>{d}</span>
                {hasEvents && <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-strong)] mt-0.5" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 jdwa-surface rounded-xl p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
          <span className="text-xs font-bold uppercase text-[var(--accent)]">Selected Date</span>
          <span className="text-xs font-semibold text-[var(--text-primary)]">{selectedDate}</span>
        </div>
        {selectedDayEvents.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-4">No events scheduled for this date.</p>
        ) : (
          selectedDayEvents.map((ev) => (
            <div key={ev.id} className="p-3.5 rounded-lg bg-[var(--bg-band)] flex flex-col gap-1">
              <span className="text-xs font-bold uppercase text-[var(--accent)]">
                {ev.status} • {ev.time}
              </span>
              {ev.isDemo && <DemoLabel />}
              <h4 className="text-sm font-bold text-[var(--text-primary)]">{ev.title}</h4>
              <p className="text-xs text-[var(--text-muted)]">{ev.venue}</p>
              <p className="text-xs text-[var(--text-muted)]">{ev.desc}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
