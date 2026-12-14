import { Calendar, List } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarGrid } from './CalendarGrid.jsx';
import { EventList } from './EventList.jsx';

export function EventsCalendar({ fixedEvents, showCalendar }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [calendarMode, setCalendarMode] = useState(searchParams.get('tab') === 'calendar' ? 'calendar' : 'list');
  const [eventFilter, setEventFilter] = useState('all');
  const [calYear, setCalYear] = useState(2027);
  const [calMonth, setCalMonth] = useState(0); // Jan 2027
  const [selectedDate, setSelectedDate] = useState('2027-01-20');

  const filteredEvents = useMemo(() => {
    return (fixedEvents || []).filter((e) => eventFilter === 'all' || e.status === eventFilter);
  }, [fixedEvents, eventFilter]);

  const firstWeekday = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const selectedDayEvents = filteredEvents.filter((e) => e.date === selectedDate);

  return (
    <>
      {/* Fixed Read-Only Competition Calendar (per PRD Non-goals & Default #3) */}
      {showCalendar && (
        <section id="events" className="jdwa-band py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">COMPETITION CALENDAR • FIXED SCHEDULE</span>
                <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1">Train for what&apos;s next.</h2>
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    setCalendarMode('list');
                    setSearchParams({});
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold ${
                    calendarMode === 'list' ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" /> Event List
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCalendarMode('calendar');
                    setSearchParams({ tab: 'calendar' });
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold ${
                    calendarMode === 'calendar' ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" /> Event Calendar
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All Events' },
                { key: 'upcoming', label: 'Upcoming Events' },
                { key: 'completed', label: 'Completed Events' },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setEventFilter(f.key)}
                  className={`px-3 py-1 rounded text-xs font-semibold border ${
                    eventFilter === f.key ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {calendarMode === 'list' ? (
              <EventList events={filteredEvents} />
            ) : (
              <CalendarGrid
                filteredEvents={filteredEvents}
                calYear={calYear}
                calMonth={calMonth}
                selectedDate={selectedDate}
                firstWeekday={firstWeekday}
                daysInMonth={daysInMonth}
                selectedDayEvents={selectedDayEvents}
                setCalMonth={setCalMonth}
                setCalYear={setCalYear}
                setSelectedDate={setSelectedDate}
              />
            )}
          </div>
        </section>
      )}
    </>
  );
}
