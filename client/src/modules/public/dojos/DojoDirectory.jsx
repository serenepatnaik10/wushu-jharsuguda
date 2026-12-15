import { Clock, MapPin, Phone, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function DojoDirectory({ dojos, openLightbox, onViewMap, onContact }) {
  const [areaFilter, setAreaFilter] = useState('All');
  const [search, setSearch] = useState('');

  const areaOptions = useMemo(() => {
    const areas = new Set((dojos || []).map((d) => d.areaTown));
    return ['All', ...Array.from(areas)];
  }, [dojos]);

  const filteredDojos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (dojos || []).filter((d) => {
      const areaOk = areaFilter === 'All' || d.areaTown === areaFilter;
      const qOk = !q || d.name.toLowerCase().includes(q) || d.fullAddress.toLowerCase().includes(q) || d.headCoachName.toLowerCase().includes(q);
      return areaOk && qOk;
    });
  }, [dojos, areaFilter, search]);

  return (
    <>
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
                  src={safeUrl(d.centrePhoto) || '/images/photos/kung-fu-in-iran-qom-mohammad-akbari-05.jpg'}
                  alt={d.centrePhotoAlt || d.name}
                  loading="lazy"
                  decoding="async"
                  width={1200}
                  height={400}
                  className="w-full h-48 object-contain bg-[var(--bg-band)] border-b border-[var(--border-subtle)]"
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
                            src={safeUrl(src) || '/images/photos/kung-fu-in-iran-qom-mohammad-akbari-05.jpg'}
                            alt={`${d.name} facility photo ${idx + 1}`}
                            loading="lazy"
                            decoding="async"
                            width={80}
                            height={56}
                            className="w-20 h-14 object-contain bg-[var(--bg-band)] transition-transform"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-2 mt-auto">
                    <button type="button" onClick={() => onViewMap(d)} className="jdwa-btn-outline inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs">
                      <MapPin className="w-3.5 h-3.5" /> View location
                    </button>
                    {d.contactButtonLabel && (
                      <button type="button" onClick={() => onContact(d)} className="jdwa-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs">
                        {d.contactButtonLabel}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
