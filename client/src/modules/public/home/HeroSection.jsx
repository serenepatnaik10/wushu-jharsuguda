import { ArrowUpRight, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { safeUrl } from '../../../shared/safeUrl.js';

export function HeroSection({ hero, openLightbox }) {
  const heroLightboxItems = [
    {
      src: safeUrl(hero.heroShowcasePhoto) || '/images/photos/hero-taolu.jpg',
      title: hero.heroPhotoTitle || '',
      description: hero.heroPhotoDescription || '',
      alt: hero.heroPhotoAlt || hero.heroPhotoTitle || '',
    },
    ...(hero.stripPhotographs || []).map((p) => ({
      src: safeUrl(p.url),
      title: p.title,
      description: p.description,
      alt: p.alt || p.title,
    })),
  ];

  return (
    <>
      {/* HERO SECTION */}
      <section className="py-16 md:py-20 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5">
              {hero.topTagline && <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{hero.topTagline}</span>}
              {(hero.headlineLine1 || hero.headlineLine2) && (
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase leading-tight">
                  {hero.headlineLine1 && <span className="block text-[var(--text-primary)]">{hero.headlineLine1}</span>}
                  {hero.headlineLine2 && <span className="block text-[var(--accent)]">{hero.headlineLine2}</span>}
                </h1>
              )}
              {hero.associationSubtitle && <p className="font-editorial text-lg text-[var(--text-primary)]">{hero.associationSubtitle}</p>}
              {hero.introDescription && <p className="text-base text-[var(--text-muted)] max-w-xl">{hero.introDescription}</p>}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {hero.primaryButtonLabel && (
                  <Link to={safeUrl(hero.primaryButtonLink) || '/dojos'} className="jdwa-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm">
                    <span>{hero.primaryButtonLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                )}
                {hero.championshipsButtonLabel && (
                  <Link to="/achievements" className="jdwa-btn-outline inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm">
                    <Trophy className="w-4 h-4" />
                    <span>{hero.championshipsButtonLabel}</span>
                  </Link>
                )}
                {hero.registrationButtonLabel && (
                  <Link to="/contact" className="jdwa-btn-outline inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm">
                    <span>{hero.registrationButtonLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <button type="button" onClick={() => openLightbox(heroLightboxItems[0], heroLightboxItems)} className="group w-full jdwa-surface rounded-xl p-2 text-left overflow-hidden">
                <img
                  src={safeUrl(hero.heroShowcasePhoto) || '/images/photos/hero-taolu.jpg'}
                  alt={hero.heroPhotoAlt || hero.heroPhotoTitle || ''}
                  loading="eager"
                  fetchPriority="high"
                  width={1200}
                  height={900}
                  className="w-full aspect-[4/3] object-cover rounded-lg group-hover:scale-[1.02] transition-transform duration-200"
                />
              </button>
            </div>
          </div>

          {/* Hero Strip */}
          <div className="flex flex-col gap-4 pt-6 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-bold uppercase tracking-wider">
              {hero.stripLocationLabel && <span className="text-[var(--accent)]">{hero.stripLocationLabel}</span>}
              {hero.stripLocationLabel && hero.stripDisciplinesLabel && (
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  /
                </span>
              )}
              {hero.stripDisciplinesLabel && <span className="text-[var(--text-primary)]">{hero.stripDisciplinesLabel}</span>}
              {hero.stripDisciplinesLabel && hero.stripMottoLabel && (
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  /
                </span>
              )}
              {hero.stripMottoLabel && <span className="text-[var(--accent)]">{hero.stripMottoLabel}</span>}
            </div>

            {hero.stripPhotographs?.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hero.stripPhotographs.map((photo, idx) => (
                  <button
                    key={photo.title || idx}
                    type="button"
                    onClick={() => openLightbox({ src: photo.url, title: photo.title, description: photo.description, alt: photo.alt || photo.title }, heroLightboxItems)}
                    className="group jdwa-surface rounded-lg overflow-hidden text-left"
                  >
                    <img
                      src={safeUrl(photo.url) || '/images/photos/dojo-interior.jpg'}
                      alt={photo.alt || photo.title}
                      loading="lazy"
                      decoding="async"
                      width={800}
                      height={450}
                      className="w-full aspect-video object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  </button>
                ))}
              </div>
            )}

            {hero.stripCaption && <p className="text-xs text-[var(--text-muted)]">{hero.stripCaption}</p>}
          </div>
        </div>
      </section>
    </>
  );
}
