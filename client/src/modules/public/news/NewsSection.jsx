import { Calendar, List, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { NewsFilters } from './NewsFilters.jsx';
import { NewsList } from './NewsList.jsx';
import { EventList } from './EventList.jsx';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function NewsSection({ articles, fixedEvents, showCalendar }) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('news');
  const [eventFilter, setEventFilter] = useState('all');
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  });
  const [hasInitCalendar, setHasInitCalendar] = useState(false);

  const searchParams = new URLSearchParams(window.location.search);
  const [, setSearchParams] = useSearchParams();

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (articles || []).filter((a) => {
      const catOk = category === 'All' || a.category === category;
      const qOk = !q || a.title.toLowerCase().includes(q) || a.shortSummary.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [articles, category, search]);

  const filteredEvents = useMemo(() => {
    return (fixedEvents || []).filter((e) => eventFilter === 'all' || e.status === eventFilter);
  }, [fixedEvents, eventFilter]);

  const initialCalendarMonth = useMemo(() => {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const dated = (fixedEvents || [])
      .map((e) => ({ dateStr: e.date, parsed: e.date ? new Date(`${e.date}T00:00:00`) : null }))
      .filter((e) => e.parsed && !Number.isNaN(e.parsed.getTime()))
      .sort((a, b) => a.parsed - b.parsed);
    const upcoming = dated.find((e) => e.parsed >= todayStart);
    const target = upcoming ? upcoming.parsed : today;
    return { year: target.getFullYear(), month: target.getMonth(), dateStr: upcoming ? upcoming.dateStr : `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01` };
  }, [fixedEvents]);

  useEffect(() => {
    if (!hasInitCalendar && showCalendar) {
      setHasInitCalendar(true);
      setCalYear(initialCalendarMonth.year);
      setCalMonth(initialCalendarMonth.month);
      setSelectedDate(initialCalendarMonth.dateStr);
    }
  }, [initialCalendarMonth, hasInitCalendar, showCalendar]);

  const firstWeekday = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const selectedDayEvents = filteredEvents.filter((e) => e.date === selectedDate);

  if (!showCalendar) {
    return (
      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <NewsFilters search={search} onSearchChange={setSearch} category={category} onCategoryChange={setCategory} />
          <NewsList articles={filteredArticles} />
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 border-b border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">FROM THE COMMUNITY</span>
            <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">The latest from the mat.</h1>
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full sm:w-72 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                setViewMode('news');
                setSearchParams({});
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold ${
                viewMode === 'news' ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--text-primary)]'
              }`}
            >
              News
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('calendar');
                setSearchParams({ tab: 'calendar' });
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold ${
                viewMode === 'calendar' ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--text-primary)]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Calendar
            </button>
          </div>

          {viewMode === 'calendar' && (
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
          )}

          {viewMode === 'news' && (
            <div className="flex flex-wrap gap-2">
              {['All', 'Training', 'Association', 'Achievements', 'Championships'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                    category === cat ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {viewMode === 'news' ? (
          <NewsList articles={filteredArticles} />
        ) : (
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
        )}
      </div>
    </section>
  );
}
