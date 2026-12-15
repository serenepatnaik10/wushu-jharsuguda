import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getAbout } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { useAsyncData } from '../../shared/useAsyncData.js';
import { AboutModals } from './about/AboutModals.jsx';
import { AboutStory } from './about/AboutStory.jsx';
import { AthletesSection } from './about/AthletesSection.jsx';
import { CoachesSection } from './about/CoachesSection.jsx';
import { MembersSection } from './about/MembersSection.jsx';

export function AboutPage() {
  const { openLightbox, siteData } = useOutletContext() || {};
  const seo = siteData?.seo || {};
  const { data, loading, error, retry } = useAsyncData(getAbout, []);
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedCoach, setSelectedCoach] = useState(null);

  if (loading || error) {
    return <LoadState loading={loading} error={error} retry={retry} loadingMessage="Loading association profile…" errorMessage="Unable to load the association profile. Please try again." />;
  }

  const about = data?.about || {};
  const members = data?.members || [];
  const coaches = data?.coaches || [];
  const athletes = data?.athletes || [];

  return (
    <div>
      <SEOHead title={seo.aboutTitle || ''} description={seo.aboutDescription || ''} />

      <AboutStory about={about} openLightbox={openLightbox} />
      <MembersSection members={members} onSelectMember={setSelectedMember} />
      <CoachesSection coaches={coaches} onSelectCoach={setSelectedCoach} />
      <AthletesSection athletes={athletes} ageReferenceYear={data?.ageReferenceYear} athleteCategories={data?.athleteCategories || []} />

      <AboutModals selectedMember={selectedMember} selectedCoach={selectedCoach} onCloseMember={() => setSelectedMember(null)} onCloseCoach={() => setSelectedCoach(null)} />
    </div>
  );
}
