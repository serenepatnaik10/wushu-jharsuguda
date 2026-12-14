import { Calendar, Clock, MapPin, Phone, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getDojos } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { Modal } from '../../shared/Modal.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { DemoLabel } from '../../shared/DemoLabel.jsx';
import { safeUrl } from '../../shared/safeUrl.js';
import { useAsyncData } from '../../shared/useAsyncData.js';

export function DojosPage() {
  const { openLightbox } = useOutletContext() || {};
  const { data, loading, error, retry } = useAsyncData(getDojos, []);
  const [areaFilter, setAreaFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sessionFilter, setSessionFilter] = useState('All');
  const [mapDojo, setMapDojo] = useState(null);
  const [contactDojo, setContactDojo] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  const areaOptions = useMemo(() => {
    const areas = new Set((data?.dojos || []).map((d) => d.areaTown));
    return ['All', ...Array.from(areas)];
  }, [data]);

  const filteredDojos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.dojos || []).filter((d) => {
      const areaOk = areaFilter === 'All' || d.areaTown === areaFilter;
      const qOk = !q || d.name.toLowerCase().includes(q) || d.fullAddress.toLowerCase().includes(q) || d.headCoachName.toLowerCase().includes(q);
      return areaOk && qOk;
    });
  }, [data, areaFilter, search]);

  const filteredSessions = useMemo(() => {
    return (data?.sessions || []).filter((s) => sessionFilter === 'All' || s.status === sessionFilter);
  }, [data, sessionFilter]);

  if (loading || error) {
    return <LoadState loading={loading} error={error} retry={retry} loadingMessage="Loading training centres…" errorMessage="Unable to load training centres. Please try again." />;
  }

  const hub = data?.trainingHub || {};
  const summary = data?.computedSummary || {};

  return (
    <div>
      <SEOHead title="Dojos & Training Sessions" description="Find affiliated Wushu training centres in Jharsuguda and Brajrajnagar, view coaches, training hours, and upcoming sessions." />

      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">TRAINING CENTRES</span>
              <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">Affiliated Dojos in Jharsuguda</h1>
            </div>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search training centre or coach..."
              className="w-full sm:w-72 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {areaOptions.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => setAreaFilter(area)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                  areaFilter === area ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {area}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredDojos.map((d) => (
              <article key={d._id} className="jdwa-surface rounded-xl overflow-hidden flex flex-col">
                <img
                  src={safeUrl(d.centrePhoto) || '/images/dojo-sarbahal.svg'}
                  alt={d.centrePhotoAlt || d.name}
                  loading="lazy"
                  className="w-full h-48 object-cover border-b border-[var(--border-subtle)]"
                />
                <div className="p-6 flex flex-col gap-3 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-[var(--accent)]">{d.centreTag}</span>
                    <span className="px-2.5 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-semibold text-[var(--accent)]">{d.disciplinesOffered}</span>
                  </div>
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">{d.name}</h2>
                  {d.isDemo && <DemoLabel />}
                  <p className="text-sm text-[var(--text-muted)]">{d.overview}</p>
                  <div className="flex flex-col gap-1 text-sm text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[var(--accent)]" /> {d.fullAddress}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Users className="w-4 h-4 text-[var(--accent)]" /> {d.headCoachName}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Phone className="w-4 h-4 text-[var(--accent)]" /> {d.contactPhone}
                    </span>
                    {d.trainingHours && (
                      <span className="inline-flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[var(--accent)]" /> {d.trainingHours}
                      </span>
                    )}
                  </div>
                  {d.facilities && (
                    <p className="text-xs text-[var(--text-muted)]">
                      <strong>Facilities:</strong> {d.facilities}
                    </p>
                  )}
                  {d.facilityPhotos?.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {d.facilityPhotos.map((src, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            openLightbox?.(
                              { src, title: d.name, description: d.overview, alt: `${d.name} facility photo ${idx + 1}` },
                              d.facilityPhotos.map((s, i) => ({
                                src: s,
                                title: d.name,
                                description: d.overview,
                                alt: `${d.name} facility photo ${i + 1}`,
                              })),
                            )
                          }
                          className="rounded-lg overflow-hidden border border-[var(--border-subtle)] group"
                        >
                          <img
                            src={safeUrl(src) || '/images/dojo-sarbahal.svg'}
                            alt={`${d.name} facility photo ${idx + 1}`}
                            loading="lazy"
                            className="w-20 h-14 object-cover group-hover:scale-[1.05] transition-transform"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-2 mt-auto">
                    <button type="button" onClick={() => setMapDojo(d)} className="jdwa-btn-outline inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs">
                      <MapPin className="w-3.5 h-3.5" /> View location
                    </button>
                    <button type="button" onClick={() => setContactDojo(d)} className="jdwa-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs">
                      {d.contactButtonLabel || 'Contact centre'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Training Hub Summary & Sessions */}
      <section className="jdwa-band py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">TRAINING HUB &amp; SCHEDULES</span>
            <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1">{hub.panelHeading || 'Training Centres, Schedules & Sessions'}</h2>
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
                onClick={() => setSelectedSession(s)}
                className="jdwa-surface rounded-xl p-4 text-left flex flex-col sm:flex-row gap-4 items-center hover:border-[var(--border-strong)] transition-colors"
              >
                <img src={safeUrl(s.sessionPhoto) || '/images/group-practice.svg'} alt={s.sessionPhotoAlt || s.title} loading="lazy" className="w-full sm:w-32 h-24 object-cover rounded-lg shrink-0" />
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

      <Modal open={Boolean(mapDojo)} onClose={() => setMapDojo(null)} eyebrow="DOJO LOCATION MAP" title={mapDojo?.name}>
        {mapDojo && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-[var(--text-muted)]">{mapDojo.fullAddress}</p>
            <div className="w-full h-72 rounded-lg overflow-hidden border border-[var(--border-subtle)]">
              <iframe
                title={`${mapDojo.name} Map`}
                className="w-full h-full border-0"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(mapDojo.mapLocation || '83.98,21.84,84.04,21.88')}&layer=mapnik`}
              />
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(contactDojo)} onClose={() => setContactDojo(null)} eyebrow="CENTRE CONTACT DETAILS" title={contactDojo?.name}>
        {contactDojo && (
          <div className="flex flex-col gap-2 text-sm text-[var(--text-muted)]">
            <p>
              <strong className="text-[var(--text-primary)]">Head Coach:</strong> {contactDojo.headCoachName}
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">Phone:</strong> {contactDojo.contactPhone}
            </p>
            {contactDojo.contactEmail && (
              <p>
                <strong className="text-[var(--text-primary)]">Email:</strong> {contactDojo.contactEmail}
              </p>
            )}
            <p>
              <strong className="text-[var(--text-primary)]">Address:</strong> {contactDojo.fullAddress}
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">Hours:</strong> {contactDojo.trainingHours}
            </p>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(selectedSession)} onClose={() => setSelectedSession(null)} eyebrow={selectedSession?.status} title={selectedSession?.title}>
        {selectedSession && (
          <div className="flex flex-col gap-4">
            <img src={safeUrl(selectedSession.sessionPhoto) || '/images/group-practice.svg'} alt={selectedSession.title} className="w-full h-52 object-cover rounded-lg" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <p className="p-3 rounded-lg bg-[var(--bg-band)]">
                <Calendar className="w-4 h-4 inline mr-1.5 text-[var(--accent)]" />
                {new Date(selectedSession.sessionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} • {selectedSession.timeWindow}
              </p>
              <p className="p-3 rounded-lg bg-[var(--bg-band)]">
                <strong>Academy:</strong> {selectedSession.academyName}
              </p>
              <p className="p-3 rounded-lg bg-[var(--bg-band)]">
                <strong>Coach:</strong> {selectedSession.assignedCoach}
              </p>
              <p className="p-3 rounded-lg bg-[var(--bg-band)]">
                <strong>Trainees:</strong> {selectedSession.participatingTrainees}
              </p>
            </div>
            <p className="text-sm text-[var(--text-muted)]">{selectedSession.description}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
