import { Clock, MapPin, Phone, Users, Eye } from 'lucide-react';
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

          <div className="overflow-x-auto">
            <table className="w-full border-collapse" role="table">
              <thead>
                <tr className="bg-[var(--bg-band)] border-b border-[var(--border-subtle)]">
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--accent)]">S. No.</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Training Centre / Dojo Name</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Location / Address</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Coach / Instructor</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Contact Information</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDojos.map((d, idx) => (
                  <tr key={d._id} className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-band)] transition-colors">
                    <td className="px-4 py-4 text-sm text-[var(--text-primary)] font-medium">{idx + 1}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-start gap-3">
                        <img
                          src={safeUrl(d.centrePhoto) || '/images/photos/kung-fu-in-iran-qom-mohammad-akbari-05.jpg'}
                          alt={d.centrePhotoAlt || d.name}
                          loading="lazy"
                          decoding="async"
                          width={120}
                          height={80}
                          className="w-24 h-16 rounded-lg bg-[var(--bg-band)] object-contain shrink-0 border border-[var(--border-subtle)]"
                        />
                        <div className="flex flex-col gap-1 min-w-0">
                          <span className="font-semibold text-[var(--text-primary)] truncate">{d.name}</span>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold uppercase text-[var(--accent)]">{d.centreTag}</span>
                            <span className="px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-semibold text-[var(--accent)]">{d.disciplinesOffered}</span>
                            {d.isDemo && <DemoLabel />}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-[var(--text-muted)]">
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[var(--accent)]" />
                          {d.fullAddress}
                        </span>
                        {d.facilities && (
                          <span className="text-xs">
                            <strong>Facilities:</strong> {d.facilities}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-[var(--text-primary)]">
                      <div className="inline-flex items-center gap-2">
                        <Users className="w-4 h-4 text-[var(--accent)]" />
                        {d.headCoachName}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-[var(--text-muted)]">
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center gap-2">
                          <Phone className="w-4 h-4 text-[var(--accent)]" />
                          {d.contactPhone}
                        </span>
                        {d.contactEmail && (
                          <span className="inline-flex items-center gap-2">
                            <span className="w-4 h-4 text-[var(--accent)]">@</span>
                            {d.contactEmail}
                          </span>
                        )}
                        {d.trainingHours && (
                          <span className="inline-flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[var(--accent)]" />
                            {d.trainingHours}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => onViewMap(d)} className="jdwa-btn-outline inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs">
                          <Eye className="w-3.5 h-3.5" /> View Details
                        </button>
                        {d.contactButtonLabel && (
                          <button type="button" onClick={() => onContact(d)} className="jdwa-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs">
                            {d.contactButtonLabel}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredDojos.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[var(--text-muted)]">
                      No training centres found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
