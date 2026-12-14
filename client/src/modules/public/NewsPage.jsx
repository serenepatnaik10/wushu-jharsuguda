import { ArrowUpRight, Calendar, ChevronLeft, ChevronRight, List } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getNews } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { DemoLabel } from '../../shared/DemoLabel.jsx';
import { safeUrl } from '../../shared/safeUrl.js';
import { useAsyncData } from '../../shared/useAsyncData.js';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function NewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, loading, error, retry } = useAsyncData(getNews, []);

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  // Fixed read-only Competition Calendar state
  const [calendarMode, setCalendarMode] = useState(searchParams.get('tab') === 'calendar' ? 'calendar' : 'list');
  const [eventFilter, setEventFilter] = useState('all');
  const [calYear, setCalYear] = useState(2027);
  const [calMonth, setCalMonth] = useState(0); // Jan 2027
  const [selectedDate, setSelectedDate] = useState('2027-01-20');

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.articles || []).filter((a) => {
      const catOk = category === 'All' || a.category === category;
      const qOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.shortSummary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [data, category, search]);

  const filteredEvents = useMemo(() => {
    return (data?.fixedEvents || []).filter((e) => eventFilter === 'all' || e.status === eventFilter);
  }, [data, eventFilter]);

  if (loading || error) {
    return (
      <LoadState
        loading={loading}
        error={error}
        retry={retry}
        loadingMessage="Loading news and events…"
        errorMessage="Unable to load news and events. Please try again."
      />
    );
  }

  const firstWeekday = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const selectedDayEvents = filteredEvents.filter((e) => e.date === selectedDate);

  return (
    <div>
      <SEOHead title="News & Competition Calendar" description="Read updates from Jharsuguda District Wushu Association and browse upcoming district competitions." />

      {/* News Section */}
      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">FROM THE COMMUNITY</span>
              <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">
                The latest from the mat.
              </h1>
            </div>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full sm:w-72 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['All', 'Training', 'Association', 'Achievements', 'Championships'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                  category === cat
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredArticles.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No matching articles found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredArticles.map((art) => (
                <article key={art._id} className="jdwa-surface rounded-xl overflow-hidden flex flex-col">
                  <img
                    src={safeUrl(art.coverPhoto) || '/images/group-practice.svg'}
                    alt={art.coverPhotoAlt || art.title}
                    loading="lazy"
                    className="w-full h-44 object-cover border-b border-[var(--border-subtle)]"
                  />
                  <div className="p-5 flex flex-col gap-2 flex-1">
                    <span className="text-xs font-bold uppercase text-[var(--accent)]">
                      {art.category} / {art.displayMonthYear}
                    </span>
                    {art.isDemo && <DemoLabel />}
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">{art.title}</h2>
                    <p className="text-sm text-[var(--text-muted)] flex-1">{art.shortSummary}</p>
                    <Link
                      to={`/news/${art._id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline pt-2"
                    >
                      <span>Read full article</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Fixed Read-Only Competition Calendar (per PRD Non-goals & Default #3) */}
      {data?.showEventsCalendarPublic !== false && (
        <section id="events" className="jdwa-band py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  COMPETITION CALENDAR • FIXED SCHEDULE
                </span>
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
                { key: 'completed', label: 'Completed Events' }
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setEventFilter(f.key)}
                  className={`px-3 py-1 rounded text-xs font-semibold border ${
                    eventFilter === f.key
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {calendarMode === 'list' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredEvents.map((ev) => (
                  <article key={ev.id} className="jdwa-surface rounded-xl p-5 flex flex-col gap-2">
                    <span className="w-fit px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold uppercase text-[var(--accent)]">
                      {ev.status} • {ev.category}
                    </span>
                    {ev.isDemo && <DemoLabel />}
                    <h3 className="text-base font-bold text-[var(--text-primary)]">{ev.title}</h3>
                    <p className="text-xs font-semibold text-[var(--accent)]">{ev.displayDate} • {ev.time}</p>
                    <p className="text-xs text-[var(--text-muted)]">{ev.venue}</p>
                    <p className="text-sm text-[var(--text-muted)] flex-1">{ev.desc}</p>
                  </article>
                ))}
              </div>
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
                    <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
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
                            isSel
                              ? 'border-2 border-[var(--accent)] bg-[var(--badge-bg)] font-bold text-[var(--accent)]'
                              : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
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
                        <span className="text-xs font-bold uppercase text-[var(--accent)]">{ev.status} • {ev.time}</span>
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
      )}
    </div>
  );
}
