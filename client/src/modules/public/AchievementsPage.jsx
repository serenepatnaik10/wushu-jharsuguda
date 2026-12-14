import { Award as AwardIcon, ExternalLink, FileCheck, Medal, Shield, Trophy, ZoomIn } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getAchievements } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { Modal } from '../../shared/Modal.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { DemoLabel } from '../../shared/DemoLabel.jsx';
import { safeUrl } from '../../shared/safeUrl.js';
import { useAsyncData } from '../../shared/useAsyncData.js';

export function AchievementsPage() {
  const { openLightbox } = useOutletContext();
  const { data, loading, error, retry } = useAsyncData(getAchievements, []);
  const [medalFilter, setMedalFilter] = useState('All');
  const [champFilter, setChampFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [search, setSearch] = useState('');

  const [selectedAthlete, setSelectedAthlete] = useState(null);
  const [champsHubOpen, setChampsHubOpen] = useState(false);
  const [selectedChamp, setSelectedChamp] = useState(null);
  const [awardsHubOpen, setAwardsHubOpen] = useState(false);
  const [selectedAward, setSelectedAward] = useState(null);
  const [docModal, setDocModal] = useState(null); // 'certificates' | 'affiliations' | 'bodies'
  const [selectedCert, setSelectedCert] = useState(null);
  const [certZoom, setCertZoom] = useState(false);

  const champNames = useMemo(() => {
    const s = new Set();
    (data?.athleteProfiles || []).forEach((p) => {
      (p.championshipHistory || []).forEach((h) => {
        if (h.championshipName) s.add(h.championshipName);
      });
    });
    return ['All', ...Array.from(s).sort()];
  }, [data]);

  const yearsList = useMemo(() => {
    const s = new Set();
    (data?.athleteProfiles || []).forEach((p) => {
      (p.championshipHistory || []).forEach((h) => {
        if (h.year) s.add(String(h.year));
      });
    });
    return ['All', ...Array.from(s).sort((a, b) => Number(b) - Number(a))];
  }, [data]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.athleteProfiles || []).filter((p) => {
      const mOk = medalFilter === 'All' || p.primaryMedalTier === medalFilter;
      const cOk = champFilter === 'All' || (p.championshipHistory || []).some((h) => h.championshipName === champFilter);
      const yOk = yearFilter === 'All' || (p.championshipHistory || []).some((h) => String(h.year) === yearFilter);
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.discipline.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return mOk && cOk && yOk && qOk;
    });
  }, [data, medalFilter, champFilter, yearFilter, search]);

  if (loading || error) {
    return (
      <LoadState
        loading={loading}
        error={error}
        retry={retry}
        loadingMessage="Loading achievements…"
        errorMessage="Unable to load achievements. Please try again."
      />
    );
  }

  const stats = data?.stats || {};
  const cfg = data?.medalStatsConfig || {};
  const championships = data?.championships || [];
  const awards = data?.awards || [];
  const certificates = data?.certificates || [];
  const affiliations = data?.affiliations || [];
  const sportsBodies = data?.sportsBodies || [];
  const partnersSummary = data?.partnersSummary || {};
  const albums = data?.albums || [];

  return (
    <div>
      <SEOHead title="Achievements, Awards & Recognition" description="View Jharsuguda District Wushu Association medal statistics, athlete achievements, championships, awards, certificates, and affiliations." />

      {/* Stats & Athlete Achievements */}
      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">ATHLETE ACHIEVEMENTS</span>
              <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">
                {cfg.statisticsHeading || 'Championships & Medal Statistics'}
              </h1>
              <p className="text-sm text-[var(--text-muted)] mt-1">{cfg.introductoryText}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setChampsHubOpen(true)} className="jdwa-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
                <Trophy className="w-4 h-4" /> Championships ({championships.length})
              </button>
              <button type="button" onClick={() => setAwardsHubOpen(true)} className="jdwa-btn-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
                <AwardIcon className="w-4 h-4" /> Explore {awards.length} Awards
              </button>
            </div>
          </div>

          {cfg.showMedalTotalsAndBreakdowns !== false && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {[
                { label: 'Championships', val: stats.participated ?? 0, color: 'text-[var(--accent)]' },
                { label: 'Gold Medals', val: stats.gold ?? 0, color: 'text-[var(--medal-gold)]' },
                { label: 'Silver Medals', val: stats.silver ?? 0, color: 'text-[var(--medal-silver)]' },
                { label: 'Bronze Medals', val: stats.bronze ?? 0, color: 'text-[var(--medal-bronze)]' },
                { label: 'Total Medals', val: stats.totalMedals ?? 0, color: 'text-[var(--text-primary)]' }
              ].map((s, idx) => (
                <div key={s.label} className={`jdwa-surface rounded-xl p-4 text-center ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}>
                  <span className={`block font-display text-3xl ${s.color}`}>{s.val}</span>
                  <span className="text-xs font-semibold uppercase text-[var(--text-muted)]">{s.label}</span>
                </div>
              ))}
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['All', 'Gold', 'Silver', 'Bronze'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMedalFilter(m)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                    medalFilter === m
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {m === 'All' ? 'All Winners' : `${m} Winners`}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={cfg.searchPlaceholder || 'Search athlete name...'}
                className="flex-1 sm:w-56 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
              {cfg.showChampionshipAndYearFilters !== false && (
                <>
                  <select
                    aria-label="Filter by championship"
                    value={champFilter}
                    onChange={(e) => setChampFilter(e.target.value)}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  >
                    {champNames.map((c) => (
                      <option key={c} value={c}>{c === 'All' ? 'All Championships' : c}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter by year"
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  >
                    {yearsList.map((y) => (
                      <option key={y} value={y}>{y === 'All' ? 'All Years' : y}</option>
                    ))}
                  </select>
                </>
              )}
            </div>
          </div>

          {filteredProfiles.length === 0 ? (
            <div className="jdwa-surface rounded-xl p-10 text-center flex flex-col items-center gap-3">
              <p className="text-base font-bold text-[var(--text-primary)]">No matching medal winners found.</p>
              <button
                type="button"
                onClick={() => {
                  setMedalFilter('All');
                  setChampFilter('All');
                  setYearFilter('All');
                  setSearch('');
                }}
                className="jdwa-btn-primary px-4 py-2 rounded-lg text-sm"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProfiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedAthlete(p)}
                  className="jdwa-surface rounded-xl p-5 text-left flex flex-col gap-3 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={safeUrl(p.photo) || '/images/avatar-athlete.svg'}
                        alt={p.photoAlt || p.name}
                        loading="lazy"
                        className="w-12 h-12 rounded-full object-cover border-2 border-[var(--accent)] shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-[var(--text-primary)] truncate">{p.name}</h3>
                        <p className="text-xs text-[var(--text-muted)] truncate">{p.discipline} • {p.category}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold uppercase text-[var(--accent)] shrink-0">
                      {p.primaryMedalTier}
                    </span>
                  </div>
                  {p.isDemo && <DemoLabel />}
                  <p className="text-xs text-[var(--text-muted)] flex-1 line-clamp-2">{p.achievementStory}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs font-semibold">
                    <span className="text-[var(--accent)]">
                      G:{p.medalCounts.gold} • S:{p.medalCounts.silver} • B:{p.medalCounts.bronze} (Total: {p.medalCounts.total})
                    </span>
                    <span className="text-[var(--text-primary)]">View profile →</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trust & Recognition */}
      <section id="recognition" className="jdwa-band py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">TRUST &amp; RECOGNITION</span>
            <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1">Connected by a common purpose.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <button
              type="button"
              onClick={() => setDocModal('certificates')}
              className="jdwa-surface rounded-xl p-6 text-left flex flex-col gap-2 hover:border-[var(--border-strong)]"
            >
              <FileCheck className="w-6 h-6 text-[var(--accent)]" />
              <span className="text-xs font-bold uppercase text-[var(--accent)]">DOCUMENT / 01 • {certificates.length} CERTIFICATES</span>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">Certificates</h3>
              <p className="text-sm text-[var(--text-muted)] flex-1">Achievement, Participation &amp; Training Certificates</p>
              <span className="text-xs font-semibold text-[var(--accent)] pt-2">Review details →</span>
            </button>

            <button
              type="button"
              onClick={() => setDocModal('affiliations')}
              className="jdwa-surface rounded-xl p-6 text-left flex flex-col gap-2 hover:border-[var(--border-strong)]"
            >
              <Shield className="w-6 h-6 text-[var(--accent)]" />
              <span className="text-xs font-bold uppercase text-[var(--accent)]">DOCUMENT / 02 • {affiliations.length} RECORDS</span>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">Affiliations</h3>
              <p className="text-sm text-[var(--text-muted)] flex-1">State &amp; District Wushu Association Affiliations</p>
              <span className="text-xs font-semibold text-[var(--accent)] pt-2">Review details →</span>
            </button>

            <button
              type="button"
              onClick={() => setDocModal('bodies')}
              className="jdwa-surface rounded-xl p-6 text-left flex flex-col gap-2 hover:border-[var(--border-strong)]"
            >
              <Medal className="w-6 h-6 text-[var(--accent)]" />
              <span className="text-xs font-bold uppercase text-[var(--accent)]">DOCUMENT / 03 • {sportsBodies.length} ORGANISATIONS</span>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">Sports bodies</h3>
              <p className="text-sm text-[var(--text-muted)] flex-1">Sample listings — recognition to be confirmed</p>
              <span className="text-xs font-semibold text-[var(--accent)] pt-2">Review details →</span>
            </button>
          </div>

          {partnersSummary.partnersAndSupportersList && (
            <div className="jdwa-surface rounded-xl p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">PARTNERS &amp; SUPPORTERS</h3>
              <p className="text-sm text-[var(--text-muted)]">{partnersSummary.partnersAndSupportersList}</p>
            </div>
          )}

          {albums.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {albums.slice(0, 6).map((alb) => (
                <button
                  key={alb._id}
                  type="button"
                  onClick={() => openLightbox({ src: alb.photograph, title: alb.title, description: alb.description, alt: alb.altText })}
                  className="jdwa-surface rounded-xl overflow-hidden text-left group"
                >
                  <img
                    src={safeUrl(alb.photograph) || '/images/podium.svg'}
                    alt={alb.altText}
                    loading="lazy"
                    className="w-full h-40 object-cover group-hover:scale-[1.02] transition-transform"
                  />
                  <div className="p-3">
                    <span className="text-xs font-bold uppercase text-[var(--accent)]">{alb.section}</span>
                    {alb.isDemo && <DemoLabel />}
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{alb.title}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Athlete Profile Modal */}
      <Modal
        open={Boolean(selectedAthlete)}
        onClose={() => setSelectedAthlete(null)}
        eyebrow="ATHLETE ACHIEVEMENT PROFILE"
        title={selectedAthlete?.name}
      >
        {selectedAthlete && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <img
                src={safeUrl(selectedAthlete.photo) || '/images/avatar-athlete.svg'}
                alt={selectedAthlete.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-[var(--accent)]"
              />
              <div>
                <p className="text-xs font-bold uppercase text-[var(--accent)]">
                  {selectedAthlete.discipline} • {selectedAthlete.category}
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  Active Years: {selectedAthlete.activeAchievementYears} • {selectedAthlete.centreName}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Gold', v: selectedAthlete.medalCounts.gold },
                { label: 'Silver', v: selectedAthlete.medalCounts.silver },
                { label: 'Bronze', v: selectedAthlete.medalCounts.bronze },
                { label: 'Total', v: selectedAthlete.medalCounts.total }
              ].map((m) => (
                <div key={m.label} className="p-2.5 rounded-lg bg-[var(--bg-band)]">
                  <span className="block font-display text-xl text-[var(--accent)]">{m.v}</span>
                  <span className="text-xs uppercase text-[var(--text-muted)]">{m.label}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-[var(--text-muted)]">{selectedAthlete.achievementStory}</p>
            {selectedAthlete.awardsReceived?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-[var(--accent)] mb-2">Awards Received</h3>
                <ul className="flex flex-col gap-1 text-sm text-[var(--text-muted)] list-disc pl-5">
                  {selectedAthlete.awardsReceived.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
            {selectedAthlete.additionalPhotos?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-[var(--accent)] mb-2">Additional Photographs</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {selectedAthlete.additionalPhotos.map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        openLightbox(
                          { src, title: selectedAthlete.name, description: selectedAthlete.achievementStory, alt: selectedAthlete.name },
                          selectedAthlete.additionalPhotos.map((s) => ({
                            src: s,
                            title: selectedAthlete.name,
                            description: selectedAthlete.achievementStory,
                            alt: selectedAthlete.name
                          }))
                        )
                      }
                      className="rounded-lg overflow-hidden border border-[var(--border-subtle)] group text-left"
                    >
                      <img src={safeUrl(src) || '/images/podium.svg'} alt={`${selectedAthlete.name} — achievement photograph ${i + 1}`} loading="lazy" className="w-full h-28 object-cover group-hover:scale-[1.03] transition-transform" />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {selectedAthlete.certificateProofImage && (
              <div>
                <h3 className="text-xs font-bold uppercase text-[var(--accent)] mb-2">Certificate Proof</h3>
                <button
                  type="button"
                  onClick={() =>
                    openLightbox({
                      src: selectedAthlete.certificateProofImage,
                      title: 'Certificate proof',
                      description: selectedAthlete.achievementStory,
                      alt: 'Certificate proof image'
                    })
                  }
                  className="rounded-lg overflow-hidden border border-[var(--border-subtle)] group text-left"
                >
                  <img src={safeUrl(selectedAthlete.certificateProofImage) || undefined} alt="Certificate proof" loading="lazy" className="w-full max-h-64 object-cover group-hover:scale-[1.02] transition-transform" />
                </button>
              </div>
            )}
            {selectedAthlete.relatedMediaLink && (
              <p className="text-sm">
                <strong>Related media:</strong>{' '}
                <a href={safeUrl(selectedAthlete.relatedMediaLink) || undefined} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[var(--accent)] font-semibold hover:underline break-all">
                  <span>{selectedAthlete.relatedMediaLink}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </p>
            )}
            <div>
              <h3 className="text-xs font-bold uppercase text-[var(--accent)] mb-2">Championship Medal History</h3>
              <div className="flex flex-col gap-2">
                {selectedAthlete.championshipHistory.map((h) => (
                  <div key={h.id} className="p-3 rounded-lg bg-[var(--bg-band)] flex items-center justify-between gap-2 text-sm">
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{h.championshipName}</p>
                      <p className="text-xs text-[var(--text-muted)]">{h.event} • {h.year}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold uppercase text-[var(--accent)]">
                      {h.medal}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Championships Hub & Detail Modals */}
      <Modal
        open={champsHubOpen && !selectedChamp}
        onClose={() => setChampsHubOpen(false)}
        eyebrow="CHAMPIONSHIPS HUB"
        title={`Championships (${championships.length})`}
      >
        <div className="flex flex-col gap-3">
          {championships.map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => setSelectedChamp(c)}
              className="p-4 rounded-xl bg-[var(--bg-band)] border border-[var(--border-subtle)] text-left flex flex-col sm:flex-row items-center gap-4 hover:border-[var(--border-strong)]"
            >
              <img src={safeUrl(c.championshipPhoto) || '/images/podium.svg'} alt={c.name} className="w-full sm:w-28 h-20 object-cover rounded-lg shrink-0" />
              <div className="flex-1">
                <span className="text-xs font-bold uppercase text-[var(--accent)]">{c.associationRole} • {c.championshipDates}</span>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{c.name}</h3>
                <p className="text-xs text-[var(--text-muted)]">{c.venue}, {c.cityState}</p>
              </div>
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={Boolean(selectedChamp)} onClose={() => setSelectedChamp(null)} eyebrow={selectedChamp?.associationRole} title={selectedChamp?.name}>
        {selectedChamp && (
          <div className="flex flex-col gap-4">
            <button type="button" onClick={() => setSelectedChamp(null)} className="text-xs font-semibold text-[var(--accent)] w-fit hover:underline">
              ← Back to Championships
            </button>
            <img src={safeUrl(selectedChamp.championshipPhoto) || '/images/podium.svg'} alt={selectedChamp.name} className="w-full h-52 object-cover rounded-lg" />
            <p className="text-sm text-[var(--text-muted)]">{selectedChamp.overviewDescription}</p>
            <p className="text-sm font-semibold text-[var(--accent)]">{selectedChamp.eventHighlights}</p>
            {selectedChamp.participatingResults?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-[var(--accent)] mb-1">Participating Athletes &amp; Results</h3>
                <ul className="flex flex-col gap-1 text-sm text-[var(--text-muted)] list-disc pl-5">
                  {selectedChamp.participatingResults.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Awards Hub & Detail */}
      <Modal open={awardsHubOpen && !selectedAward} onClose={() => setAwardsHubOpen(false)} eyebrow="HONOURS & AWARDS" title={`Awards (${awards.length})`}>
        <div className="flex flex-col gap-3">
          {awards.map((a) => (
            <button
              key={a._id}
              type="button"
              onClick={() => setSelectedAward(a)}
              className="p-4 rounded-xl bg-[var(--bg-band)] border border-[var(--border-subtle)] text-left flex flex-col gap-1 hover:border-[var(--border-strong)]"
            >
              <span className="text-xs font-bold uppercase text-[var(--medal-gold)]">{a.yearReceived} • {a.associatedEvent}</span>
              {a.isDemo && <DemoLabel />}
              <h3 className="text-base font-bold text-[var(--text-primary)]">{a.awardTitle}</h3>
              <p className="text-xs text-[var(--text-muted)]">Recipient: {a.recipientName} ({a.categoryRole})</p>
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={Boolean(selectedAward)} onClose={() => setSelectedAward(null)} eyebrow={selectedAward?.associatedEvent} title={selectedAward?.awardTitle}>
        {selectedAward && (
          <div className="flex flex-col gap-3">
            <button type="button" onClick={() => setSelectedAward(null)} className="text-xs font-semibold text-[var(--accent)] w-fit hover:underline">
              ← Back to Awards
            </button>
            <p className="text-sm"><strong>Recipient:</strong> {selectedAward.recipientName}</p>
            <p className="text-sm"><strong>Category / Role:</strong> {selectedAward.categoryRole}</p>
            <p className="text-sm"><strong>Year:</strong> {selectedAward.yearReceived}</p>
            <p className="text-sm text-[var(--text-muted)]">{selectedAward.awardDescription}</p>
          </div>
        )}
      </Modal>

      {/* Documents Modal (Certificates, Affiliations, Sports Bodies) */}
      <Modal
        open={Boolean(docModal) && !selectedCert}
        onClose={() => setDocModal(null)}
        eyebrow="RECOGNITION DOCUMENTS"
        title={
          docModal === 'certificates'
            ? `Certificates (${certificates.length})`
            : docModal === 'affiliations'
              ? `Affiliations (${affiliations.length})`
              : `Sports Bodies (${sportsBodies.length})`
        }
      >
        {docModal === 'certificates' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {certificates.map((cert) => (
              <button
                key={cert._id}
                type="button"
                onClick={() => {
                  setCertZoom(false);
                  setSelectedCert(cert);
                }}
                className="p-4 rounded-xl bg-[var(--bg-band)] border-2 border-[var(--border-strong)] text-left flex flex-col gap-1 hover:scale-[1.01] transition-transform"
              >
                <div className="flex justify-between text-xs font-bold text-[var(--accent)]">
                  <span>{cert.certificateCode || 'CERT'}</span>
                  {cert.isDemo && <DemoLabel />}
                </div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{cert.title}</h3>
                <p className="text-xs text-[var(--text-muted)]">{cert.athleteName} • {cert.eventAchievement}</p>
              </button>
            ))}
          </div>
        )}

        {docModal === 'affiliations' && (
          <div className="flex flex-col gap-3">
            {affiliations.map((aff) => (
              <div key={aff._id} className="p-4 rounded-xl bg-[var(--bg-band)] border border-[var(--border-subtle)] flex flex-col gap-1">
                <div className="flex justify-between text-xs font-bold text-[var(--accent)]">
                  <span>{aff.affiliationType}</span>
                  <span>{aff.referenceNumber}</span>
                </div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{aff.organisationName}</h3>
                {aff.isDemo && <DemoLabel />}
                <p className="text-xs text-[var(--text-muted)]">{aff.validityPeriod}</p>
                <p className="text-sm text-[var(--text-muted)]">{aff.description}</p>
              </div>
            ))}
          </div>
        )}

        {docModal === 'bodies' && (
          <div className="flex flex-col gap-3">
            {sportsBodies.map((b) => (
              <div key={b._id} className="p-4 rounded-xl bg-[var(--bg-band)] border border-[var(--border-subtle)] flex flex-col gap-1">
                <span className="w-fit px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold uppercase text-[var(--accent)]">
                  {b.verificationBadge}
                </span>
                {b.isDemo && <DemoLabel />}
                <h3 className="text-base font-bold text-[var(--text-primary)]">{b.bodyName}</h3>
                <p className="text-sm text-[var(--text-muted)]">{b.governanceRole}</p>
                <p className="text-xs text-[var(--text-muted)]">{b.governanceNote}</p>
                {b.officialWebsiteUrl && (
                  <a
                    href={safeUrl(b.officialWebsiteUrl) || undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline pt-1"
                  >
                    <span>{b.officialWebsiteUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>

      <Modal open={Boolean(selectedCert)} onClose={() => setSelectedCert(null)} eyebrow={selectedCert?.certificateCode} title={selectedCert?.title}>
        {selectedCert && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => setSelectedCert(null)} className="text-xs font-semibold text-[var(--accent)] hover:underline">
                ← Back to Certificates
              </button>
              <button type="button" onClick={() => setCertZoom((z) => !z)} className="jdwa-btn-outline inline-flex items-center gap-1 px-3 py-1 rounded text-xs">
                <ZoomIn className="w-3.5 h-3.5" /> {certZoom ? 'Reset Zoom' : 'Zoom'}
              </button>
            </div>
            <div className={`p-6 rounded-xl bg-[var(--bg-band)] border-2 border-[var(--border-strong)] text-center flex flex-col gap-2 transition-transform ${certZoom ? 'scale-105' : ''}`}>
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
                JDWA • {selectedCert.isDemo ? 'DEMO CERTIFICATE' : 'OFFICIAL CERTIFICATE'}
              </span>
              <h3 className="font-display text-2xl text-[var(--medal-gold)]">{selectedCert.title}</h3>
              <p className="text-xs text-[var(--text-muted)]">Presented to</p>
              <p className="font-editorial text-xl font-semibold text-[var(--text-primary)]">{selectedCert.athleteName}</p>
              <p className="text-sm text-[var(--text-muted)]">{selectedCert.eventAchievement}</p>
              <p className="text-xs text-[var(--accent)]">
                Issued by {selectedCert.issuingOrganisation} • {new Date(selectedCert.issueDate).toLocaleDateString('en-IN')}
              </p>
              {selectedCert.certificateScanFile && (
                <img src={safeUrl(selectedCert.certificateScanFile) || undefined} alt={selectedCert.title} className="mt-2 max-h-60 mx-auto rounded" />
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
