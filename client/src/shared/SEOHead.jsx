import { useEffect } from 'react';

export function SEOHead({ title, description }) {
  useEffect(() => {
    document.title = title ? `${title} | JDWA — Jharsuguda District Wushu Association` : 'JDWA — Jharsuguda District Wushu Association';
    const meta = document.querySelector('meta[name="description"]');
    if (meta && description) {
      meta.setAttribute('content', description);
    }
  }, [title, description]);

  return null;
}
