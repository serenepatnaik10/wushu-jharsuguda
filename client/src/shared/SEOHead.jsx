import { useEffect } from 'react';

export function SEOHead({ title, description }) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | JDWA — Jharsuguda District Wushu Association`
      : 'JDWA — Jharsuguda District Wushu Association';
    document.title = fullTitle;
    const setMeta = (selector, content) => {
      const el = document.querySelector(selector);
      if (el && content) el.setAttribute('content', content);
    };
    if (description) {
      setMeta('meta[name="description"]', description);
      setMeta('meta[property="og:description"]', description);
      setMeta('meta[name="twitter:description"]', description);
    }
    setMeta('meta[property="og:title"]', fullTitle);
    setMeta('meta[name="twitter:title"]', fullTitle);
  }, [title, description]);

  return null;
}
