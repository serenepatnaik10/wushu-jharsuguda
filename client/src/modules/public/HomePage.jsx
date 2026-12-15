import { useOutletContext } from 'react-router-dom';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { AboutPreview } from './home/AboutPreview.jsx';
import { AchievementsSummary } from './home/AchievementsSummary.jsx';
import { DojosFaqsPreview } from './home/DojosFaqsPreview.jsx';
import { HeroSection } from './home/HeroSection.jsx';
import { LatestNewsPreview } from './home/LatestNewsPreview.jsx';

export function HomePage() {
  const { siteData, openLightbox } = useOutletContext();
  const hero = siteData?.hero || {};
  const homeRules = siteData?.homeRules || {};
  const seo = siteData?.seo || {};
  const about = siteData?.about || {};
  const latestNews = siteData?.latestNews || [];
  const stats = siteData?.stats || {};
  const awardsSummary = siteData?.awardsSummary || [];
  const dojos = siteData?.dojosPreview || [];
  const faqs = siteData?.featuredFaqs || [];

  return (
    <div>
      <SEOHead title={seo.homeTitle || ''} description={seo.homeDescription || ''} />

      <HeroSection hero={hero} openLightbox={openLightbox} />
      <AboutPreview about={about} />
      <LatestNewsPreview latestNews={latestNews} homeRules={homeRules} />
      <AchievementsSummary stats={stats} awardsSummary={awardsSummary} />
      <DojosFaqsPreview dojos={dojos} faqs={faqs} homeRules={homeRules} />
    </div>
  );
}
