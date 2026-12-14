import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getAchievements } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { useAsyncData } from '../../shared/useAsyncData.js';
import { AchievementStats } from './achievements/AchievementStats.jsx';
import { AthleteModal } from './achievements/AthleteModal.jsx';
import { AthleteProfiles } from './achievements/AthleteProfiles.jsx';
import { Awards } from './achievements/Awards.jsx';
import { CertificateModal } from './achievements/CertificateModal.jsx';
import { Championships } from './achievements/Championships.jsx';
import { DocumentsModal } from './achievements/DocumentsModal.jsx';
import { RecognitionSection } from './achievements/RecognitionSection.jsx';

export function AchievementsPage() {
  const { openLightbox } = useOutletContext();
  const { data, loading, error, retry } = useAsyncData(getAchievements, []);
  const [selectedAthlete, setSelectedAthlete] = useState(null);
  const [champsHubOpen, setChampsHubOpen] = useState(false);
  const [awardsHubOpen, setAwardsHubOpen] = useState(false);
  const [docModal, setDocModal] = useState(null); // 'certificates' | 'affiliations' | 'bodies'
  const [selectedCert, setSelectedCert] = useState(null);

  if (loading || error) {
    return <LoadState loading={loading} error={error} retry={retry} loadingMessage="Loading achievements…" errorMessage="Unable to load achievements. Please try again." />;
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
  const profiles = data?.athleteProfiles || [];

  return (
    <div>
      <SEOHead
        title="Achievements, Awards & Recognition"
        description="View Jharsuguda District Wushu Association medal statistics, athlete achievements, championships, awards, certificates, and affiliations."
      />

      {/* Stats & Athlete Achievements */}
      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <AchievementStats cfg={cfg} stats={stats} championships={championships} awards={awards} onOpenChampionships={() => setChampsHubOpen(true)} onOpenAwards={() => setAwardsHubOpen(true)} />
          <AthleteProfiles profiles={profiles} cfg={cfg} onSelectAthlete={setSelectedAthlete} />
        </div>
      </section>

      <RecognitionSection
        certificates={certificates}
        affiliations={affiliations}
        sportsBodies={sportsBodies}
        partnersSummary={partnersSummary}
        albums={albums}
        onOpenDocument={setDocModal}
        openLightbox={openLightbox}
      />

      {/* Athlete Profile Modal */}
      <AthleteModal athlete={selectedAthlete} onClose={() => setSelectedAthlete(null)} openLightbox={openLightbox} />

      {/* Championships Hub & Detail Modals */}
      <Championships championships={championships} hubOpen={champsHubOpen} onCloseHub={() => setChampsHubOpen(false)} />

      {/* Awards Hub & Detail */}
      <Awards awards={awards} hubOpen={awardsHubOpen} onCloseHub={() => setAwardsHubOpen(false)} />

      {/* Documents Modal (Certificates, Affiliations, Sports Bodies) */}
      <DocumentsModal
        docModal={docModal}
        certificates={certificates}
        affiliations={affiliations}
        sportsBodies={sportsBodies}
        certSelected={Boolean(selectedCert)}
        onClose={() => setDocModal(null)}
        onSelectCertificate={setSelectedCert}
      />

      <CertificateModal key={selectedCert?._id || 'none'} certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </div>
  );
}
