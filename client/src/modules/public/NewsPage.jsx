import { useOutletContext, useSearchParams } from 'react-router-dom';
import { getNews } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { useAsyncData } from '../../shared/useAsyncData.js';
import { NewsSection } from './news/NewsSection.jsx';

export function NewsPage() {
  const { siteData } = useOutletContext() || {};
  const seo = siteData?.seo || {};
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'calendar' ? 'calendar' : 'news';
  const { data, loading, error, retry } = useAsyncData(getNews, []);

  if (loading || error) {
    return <LoadState loading={loading} error={error} retry={retry} loadingMessage="Loading news and events…" errorMessage="Unable to load news and events. Please try again." />;
  }

  return (
    <div>
      <SEOHead title={seo.newsTitle || ''} description={seo.newsDescription || ''} />

      {/* News Section with integrated Calendar */}
      <NewsSection
        articles={data?.articles || []}
        fixedEvents={data?.fixedEvents || []}
        showCalendar={data?.showEventsCalendarPublic !== false}
        tab={tab}
        onTabChange={(nextTab) => setSearchParams(nextTab === 'calendar' ? { tab: 'calendar' } : {})}
      />
    </div>
  );
}
