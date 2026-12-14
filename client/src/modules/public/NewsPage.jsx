import { useOutletContext } from 'react-router-dom';
import { getNews } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { useAsyncData } from '../../shared/useAsyncData.js';
import { EventsCalendar } from './news/EventsCalendar.jsx';
import { NewsSection } from './news/NewsSection.jsx';

export function NewsPage() {
  const { siteData } = useOutletContext() || {};
  const seo = siteData?.seo || {};
  const { data, loading, error, retry } = useAsyncData(getNews, []);

  if (loading || error) {
    return <LoadState loading={loading} error={error} retry={retry} loadingMessage="Loading news and events…" errorMessage="Unable to load news and events. Please try again." />;
  }

  return (
    <div>
      <SEOHead title={seo.newsTitle || ''} description={seo.newsDescription || ''} />

      {/* News Section */}
      <NewsSection articles={data?.articles || []} />

      <EventsCalendar fixedEvents={data?.fixedEvents || []} showCalendar={data?.showEventsCalendarPublic !== false} />
    </div>
  );
}
