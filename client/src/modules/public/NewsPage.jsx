import { getNews } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { useAsyncData } from '../../shared/useAsyncData.js';
import { EventsCalendar } from './news/EventsCalendar.jsx';
import { NewsSection } from './news/NewsSection.jsx';

export function NewsPage() {
  const { data, loading, error, retry } = useAsyncData(getNews, []);

  if (loading || error) {
    return <LoadState loading={loading} error={error} retry={retry} loadingMessage="Loading news and events…" errorMessage="Unable to load news and events. Please try again." />;
  }

  return (
    <div>
      <SEOHead title="News & Competition Calendar" description="Read updates from Jharsuguda District Wushu Association and browse upcoming district competitions." />

      {/* News Section */}
      <NewsSection articles={data?.articles || []} />

      <EventsCalendar fixedEvents={data?.fixedEvents || []} showCalendar={data?.showEventsCalendarPublic !== false} />
    </div>
  );
}
