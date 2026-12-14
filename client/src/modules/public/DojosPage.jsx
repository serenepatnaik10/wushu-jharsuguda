import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getDojos } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { useAsyncData } from '../../shared/useAsyncData.js';
import { DojoDirectory } from './dojos/DojoDirectory.jsx';
import { DojoModals } from './dojos/DojoModals.jsx';
import { TrainingHub } from './dojos/TrainingHub.jsx';

export function DojosPage() {
  const { openLightbox } = useOutletContext() || {};
  const { data, loading, error, retry } = useAsyncData(getDojos, []);
  const [mapDojo, setMapDojo] = useState(null);
  const [contactDojo, setContactDojo] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  if (loading || error) {
    return <LoadState loading={loading} error={error} retry={retry} loadingMessage="Loading training centres…" errorMessage="Unable to load training centres. Please try again." />;
  }

  const hub = data?.trainingHub || {};
  const summary = data?.computedSummary || {};

  return (
    <div>
      <SEOHead title="Dojos & Training Sessions" description="Find affiliated Wushu training centres in Jharsuguda and Brajrajnagar, view coaches, training hours, and upcoming sessions." />

      <DojoDirectory dojos={data?.dojos || []} openLightbox={openLightbox} onViewMap={setMapDojo} onContact={setContactDojo} />

      <TrainingHub hub={hub} summary={summary} sessions={data?.sessions || []} onSelectSession={setSelectedSession} />

      <DojoModals
        mapDojo={mapDojo}
        contactDojo={contactDojo}
        selectedSession={selectedSession}
        onCloseMap={() => setMapDojo(null)}
        onCloseContact={() => setContactDojo(null)}
        onCloseSession={() => setSelectedSession(null)}
      />
    </div>
  );
}
