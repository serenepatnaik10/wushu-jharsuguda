import { ExternalLink, FileText, Image } from 'lucide-react';
import photoCredits from './photoCreditsData.json';

// Licence data mirrors docs/IMAGE_CREDITS.md (the source register): every
// externally sourced photograph used on the site is listed there and here
// with its title, author and licence.
export function PhotoCreditsPage() {
  return (
    <div>
      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">LEGAL</span>
            <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)]">Photo Credits & Licences</h1>
            <p className="text-sm text-[var(--text-muted)] mt-2 max-w-3xl">
              The photographs used on this website are freely licensed works sourced from Wikimedia Commons. Each image is credited below with its title, author and licence. The association logo is
              JDWA artwork. People pictured in these photographs are not the association\u2019s actual athletes, coaches or members; where a genuine authorised photograph is unavailable, a neutral
              placeholder is shown instead. Seeded sample records carry a \u201cSample\u201d label.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {photoCredits.map((credit) => (
              <article key={credit.file} className="jdwa-surface rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-16 h-12 rounded-lg bg-[var(--bg-band)] flex items-center justify-center overflow-hidden border border-[var(--border-subtle)] shrink-0">
                    <Image className="w-8 h-8 text-[var(--accent)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">{credit.title}</h3>
                    <p className="text-xs text-[var(--text-muted)]">by {credit.author}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-semibold text-[var(--accent)]">{credit.license}</span>
                </div>
                {credit.description && <p className="text-xs text-[var(--text-muted)] line-clamp-2">{credit.description}</p>}
                <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                  <a href={credit.originalUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline">
                    <ExternalLink className="w-3 h-3" /> Source
                  </a>
                  {credit.licenseUrl && (
                    <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline">
                      <FileText className="w-3 h-3" /> Licence
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-[var(--border-subtle)]">
            <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Association Logo</h2>
            <div className="jdwa-surface rounded-xl p-5 flex flex-col gap-3 max-w-md">
              <div className="flex items-center gap-3">
                <div className="w-16 h-12 rounded-lg bg-[var(--bg-band)] flex items-center justify-center border border-[var(--border-subtle)]">
                  <img src="/images/logo-jdwa.svg" alt="JDWA Logo" loading="lazy" decoding="async" width={64} height={48} className="h-8 w-auto" />
                </div>
                <div>
                  <h3 className="font-bold text-[var(--text-primary)]">Jharsuguda District Wushu Association Logo</h3>
                  <p className="text-xs text-[var(--text-muted)]">JDWA artwork — not a Commons photograph</p>
                </div>
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                The association logo is the exclusive property of the Jharsuguda District Wushu Association. It is not sourced from Wikimedia Commons and is not covered by the licences above.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
