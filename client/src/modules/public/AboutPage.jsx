import { ShieldCheck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getAbout } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { Modal } from '../../shared/Modal.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { DemoLabel } from '../../shared/DemoLabel.jsx';
import { safeUrl } from '../../shared/safeUrl.js';
import { useAsyncData } from '../../shared/useAsyncData.js';

export function AboutPage() {
  const { openLightbox } = useOutletContext();
  const { data, loading, error, retry } = useAsyncData(getAbout, []);
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [athleteCat, setAthleteCat] = useState('All');
  const [athleteSearch, setAthleteSearch] = useState('');

  const filteredAthletes = useMemo(() => {
    if (!data?.athletes) return [];
    const q = athleteSearch.trim().toLowerCase();
    return data.athletes.filter((a) => {
      const catOk = athleteCat === 'All' || a.computedCategory === athleteCat;
      const qOk =
        !q ||
        a.fullName.toLowerCase().includes(q) ||
        a.centreName.toLowerCase().includes(q) ||
        a.primaryDiscipline.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [data, athleteCat, athleteSearch]);

  if (loading || error) {
    return (
      <LoadState
        loading={loading}
        error={error}
        retry={retry}
        loadingMessage="Loading association profile…"
        errorMessage="Unable to load the association profile. Please try again."
      />
    );
  }

  const about = data?.about || {};
  const members = data?.members || [];
  const coaches = data?.coaches || [];
  const athletes = data?.athletes || [];

  const categories = ['All', 'Sub-Junior', 'Junior', 'Senior', 'Needs Updating'];

  return (
    <div>
      <SEOHead title="About, Members & Athletes" description="Learn about Jharsuguda District Wushu Association, our executive committee, coaches, and registered athletes." />

      {/* Story & Objectives */}
      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">ABOUT THE ASSOCIATION</span>
              <h1 className="font-display text-3xl sm:text-4xl text-[var(--accent)]">{about.sectionHeading}</h1>
              <p className="font-editorial text-lg text-[var(--text-primary)]">{about.leadStatement}</p>
            </div>
            <div className="lg:col-span-7 flex flex-col gap-5">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">OUR HISTORY</h2>
                <p className="text-sm text-[var(--text-muted)]">{about.ourHistory}</p>
              </div>
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">VISION &amp; MISSION</h2>
                <p className="text-sm text-[var(--text-muted)]">{about.visionAndMission}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[about.objective01, about.objective02, about.objective03].filter(Boolean).map((obj, idx) => (
                  <div key={idx} className="jdwa-surface rounded-xl p-4">
                    <span className="text-xs font-bold text-[var(--accent)]">0{idx + 1}</span>
                    <p className="text-sm font-semibold text-[var(--text-primary)] mt-1">{obj}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {about.showcasePhotographs?.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {about.showcasePhotographs.map((p, idx) => (
                <button
                  key={p.title || idx}
                  type="button"
                  onClick={() => openLightbox({ src: p.url, title: p.title, description: p.description, alt: p.alt })}
                  className="jdwa-surface rounded-xl overflow-hidden text-left group"
                >
                  <img
                    src={safeUrl(p.url)}
                    alt={p.alt || p.title}
                    loading="lazy"
                    className="w-full h-44 object-cover group-hover:scale-[1.02] transition-transform"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Association Members */}
      <section id="members" className="jdwa-band py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">ORGANISATION CHART</span>
            <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1">Association Members ({members.length})</h2>
            <p className="text-sm text-[var(--text-muted)]">Click any member card to view their profile and role biography.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {members.map((m) => (
              <button
                key={m._id}
                type="button"
                onClick={() => setSelectedMember(m)}
                className="jdwa-surface rounded-xl p-5 flex flex-col items-center text-center gap-2 hover:border-[var(--border-strong)] transition-colors"
              >
                <img
                  src={safeUrl(m.profilePhoto) || '/images/avatar-member.svg'}
                  alt={m.profilePhotoAlt || m.fullName}
                  loading="lazy"
                  className="w-16 h-16 rounded-full object-cover border-2 border-[var(--accent)]"
                />
                <span className="text-xs font-bold uppercase text-[var(--accent)]">{m.designation}</span>
                {m.isDemo && <DemoLabel />}
                <h3 className="text-base font-bold text-[var(--text-primary)]">{m.fullName}</h3>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{m.roleBiography}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Coaches */}
      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">COACHING PANEL</span>
            <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1">Certified Coaches ({coaches.length})</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {coaches.map((c) => (
              <button
                key={c._id}
                type="button"
                onClick={() => setSelectedCoach(c)}
                className="jdwa-surface rounded-xl p-5 text-left flex items-center gap-4 hover:border-[var(--border-strong)] transition-colors"
              >
                <img
                  src={safeUrl(c.coachPhoto) || '/images/avatar-coach.svg'}
                  alt={c.coachPhotoAlt || c.coachName}
                  loading="lazy"
                  className="w-16 h-16 rounded-full object-cover border-2 border-[var(--accent)] shrink-0"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">{c.designation}</span>
                  {c.isDemo && <DemoLabel />}
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{c.coachName}</h3>
                  <p className="text-xs text-[var(--text-muted)]">{c.coachingExperience} • {c.assignedTrainingCentre}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Registered Athletes (Privacy-Preserving Public View) */}
      <section className="jdwa-band py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">DISTRICT SQUAD REGISTRY</span>
              <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1 inline-flex items-center gap-2">
                <Users className="w-7 h-7 text-[var(--accent)]" />
                <span>Registered Athletes ({athletes.length})</span>
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-1 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
                <span>
                  Categories calculated as of 1 Jan {data?.ageReferenceYear}. Dates of birth and private details are protected and hidden from public view.
                </span>
              </p>
            </div>
            <input
              type="search"
              value={athleteSearch}
              onChange={(e) => setAthleteSearch(e.target.value)}
              placeholder="Search athlete, discipline, or centre..."
              className="w-full sm:w-72 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const count = cat === 'All' ? athletes.length : athletes.filter((a) => a.computedCategory === cat).length;
              const active = athleteCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAthleteCat(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAthletes.map((a) => (
              <div key={a.id} className="jdwa-surface rounded-xl p-4 flex items-center gap-3.5">
                <img
                  src={safeUrl(a.athletePhoto) || '/images/avatar-athlete.svg'}
                  alt={a.athletePhotoAlt || a.fullName}
                  loading="lazy"
                  className="w-14 h-14 rounded-full object-cover border border-[var(--accent)] shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">{a.computedCategory}</span>
                  {a.isDemo && <DemoLabel />}
                  <h3 className="text-base font-bold text-[var(--text-primary)] truncate">{a.fullName}</h3>
                  <p className="text-xs text-[var(--text-muted)] truncate">{a.primaryDiscipline}</p>
                  <p className="text-xs text-[var(--text-muted)] truncate">{a.centreName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(selectedMember)}
        onClose={() => setSelectedMember(null)}
        eyebrow={selectedMember?.designation}
        title={selectedMember?.fullName}
      >
        {selectedMember && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <img
                src={safeUrl(selectedMember.profilePhoto) || '/images/avatar-member.svg'}
                alt={selectedMember.fullName}
                className="w-20 h-20 rounded-full object-cover border-2 border-[var(--accent)]"
              />
              <div>
                <p className="text-sm font-semibold text-[var(--accent)]">{selectedMember.designation}</p>
                <p className="text-xs text-[var(--text-muted)]">Age status: {selectedMember.ageStatusNote}</p>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)]">{selectedMember.roleBiography}</p>
            <p className="text-sm text-[var(--text-primary)]">
              <strong>Contact:</strong> {selectedMember.contactInfo}
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(selectedCoach)}
        onClose={() => setSelectedCoach(null)}
        eyebrow={selectedCoach?.designation}
        title={selectedCoach?.coachName}
      >
        {selectedCoach && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <img
                src={safeUrl(selectedCoach.coachPhoto) || '/images/avatar-coach.svg'}
                alt={selectedCoach.coachName}
                className="w-20 h-20 rounded-full object-cover border-2 border-[var(--accent)]"
              />
              <div>
                <p className="text-sm font-semibold text-[var(--accent)]">{selectedCoach.coachingExperience}</p>
                <p className="text-xs text-[var(--text-muted)]">{selectedCoach.assignedTrainingCentre}</p>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)]">{selectedCoach.coachingBio}</p>
            {selectedCoach.certificationDetails && (
              <p className="text-xs text-[var(--text-muted)]">
                <strong>Certification:</strong> {selectedCoach.certificationDetails}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
