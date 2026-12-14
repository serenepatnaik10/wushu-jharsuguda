import { ArrowUpRight, ChevronDown, HelpCircle, MapPin, Medal, Trophy } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { DemoLabel } from '../../shared/DemoLabel.jsx';
import { safeUrl } from '../../shared/safeUrl.js';

export function HomePage() {
  const { siteData, openLightbox } = useOutletContext();
  const hero = siteData?.hero || {};
  const about = siteData?.about || {};
  const latestNews = siteData?.latestNews || [];
  const stats = siteData?.stats || {};
  const awardsSummary = siteData?.awardsSummary || [];
  const dojos = siteData?.dojosPreview || [];
  const faqs = siteData?.featuredFaqs || [];

  const heroLightboxItems = [
    {
      src: safeUrl(hero.heroShowcasePhoto) || '/images/hero-kick.svg',
      title: hero.heroPhotoTitle || 'Wushu Athlete — High Side Kick',
      description: hero.heroPhotoDescription || '',
      alt: hero.heroPhotoAlt || 'Wushu athlete'
    },
    ...(hero.stripPhotographs || []).map((p) => ({
      src: safeUrl(p.url),
      title: p.title,
      description: p.description,
      alt: p.alt || p.title
    }))
  ];

  return (
    <div>
      <SEOHead
        title="Home"
        description="Jharsuguda District Wushu Association (JDWA) — Taolu & Sanda training centres, coaches, achievements, news, and Wushu quiz."
      />

      {/* HERO SECTION */}
      <section className="py-16 md:py-20 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
                {hero.topTagline || 'DISCIPLINE. COURAGE. COMMUNITY.'}
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase leading-tight">
                <span className="block text-[var(--text-primary)]">{hero.headlineLine1 || 'ROOTED IN DISCIPLINE.'}</span>
                <span className="block text-[var(--accent)]">{hero.headlineLine2 || 'BUILT FOR GREATNESS.'}</span>
              </h1>
              <p className="font-editorial text-lg text-[var(--text-primary)]">
                {hero.associationSubtitle || 'Jharsuguda District Wushu Association'}
              </p>
              <p className="text-base text-[var(--text-muted)] max-w-xl">
                {hero.introDescription}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={safeUrl(hero.primaryButtonLink) || '/dojos'}
                  className="jdwa-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm"
                >
                  <span>{hero.primaryButtonLabel || 'Explore dojos'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/achievements"
                  className="jdwa-btn-outline inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm"
                >
                  <Trophy className="w-4 h-4" />
                  <span>{hero.championshipsButtonLabel || 'Championships'}</span>
                </Link>
                <Link
                  to="/contact"
                  className="jdwa-btn-outline inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm"
                >
                  <span>{hero.registrationButtonLabel || 'Register / Enquire'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <button
                type="button"
                onClick={() => openLightbox(heroLightboxItems[0], heroLightboxItems)}
                className="group w-full jdwa-surface rounded-xl p-2 text-left overflow-hidden"
              >
                <img
                  src={safeUrl(hero.heroShowcasePhoto) || '/images/hero-kick.svg'}
                  alt={hero.heroPhotoAlt || 'Wushu athlete in red silk uniform performing a high side kick'}
                  className="w-full aspect-[4/3] object-cover rounded-lg group-hover:scale-[1.02] transition-transform duration-200"
                />
              </button>
            </div>
          </div>

          {/* Hero Strip */}
          <div className="flex flex-col gap-4 pt-6 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-bold uppercase tracking-wider">
              <span className="text-[var(--accent)]">{hero.stripLocationLabel || 'JHARSUGUDA, ODISHA'}</span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">/</span>
              <span className="text-[var(--text-primary)]">{hero.stripDisciplinesLabel || 'SANDA + TAOLU'}</span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">/</span>
              <span className="text-[var(--accent)]">{hero.stripMottoLabel || 'STRENGTH THROUGH PRACTICE'}</span>
            </div>

            {hero.stripPhotographs?.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hero.stripPhotographs.map((photo, idx) => (
                  <button
                    key={photo.title || idx}
                    type="button"
                    onClick={() =>
                      openLightbox(
                        { src: photo.url, title: photo.title, description: photo.description, alt: photo.alt || photo.title },
                        heroLightboxItems
                      )
                    }
                    className="group jdwa-surface rounded-lg overflow-hidden text-left"
                  >
                    <img
                      src={safeUrl(photo.url)}
                      alt={photo.alt || photo.title}
                      loading="lazy"
                      className="w-full aspect-video object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  </button>
                ))}
              </div>
            )}

            {hero.stripCaption && (
              <p className="text-xs text-[var(--text-muted)]">{hero.stripCaption}</p>
            )}
          </div>
        </div>
      </section>

      {/* ABOUT PREVIEW */}
      <section className="jdwa-band py-16 md:py-20 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">01 / THE ASSOCIATION</span>
            <h2 className="font-display text-3xl sm:text-4xl text-[var(--accent)]">
              {about.sectionHeading || 'More than a sport. A way forward.'}
            </h2>
            <p className="font-editorial text-base text-[var(--text-muted)]">{about.leadStatement}</p>
            <Link to="/about" className="jdwa-btn-outline w-fit inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm mt-2">
              <span>Meet members, coaches &amp; athletes</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-7 lg:border-l border-[var(--border-subtle)] lg:pl-8 flex flex-col gap-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">OUR HISTORY</h3>
              <p className="text-sm text-[var(--text-muted)]">{about.ourHistory}</p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">VISION &amp; MISSION</h3>
              <p className="text-sm text-[var(--text-muted)]">{about.visionAndMission}</p>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {[about.objective01, about.objective02, about.objective03].filter(Boolean).map((obj, idx) => (
                <li key={idx} className="jdwa-surface rounded-lg p-3 text-sm">
                  <span className="block text-xs font-bold text-[var(--accent)] mb-0.5">0{idx + 1}</span>
                  <span className="font-semibold text-[var(--text-primary)]">{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* LATEST NEWS PREVIEW */}
      <section className="py-16 md:py-20 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">02 / FROM THE COMMUNITY</span>
              <h2 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">The latest from the mat.</h2>
            </div>
            <Link to="/news" className="jdwa-btn-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
              <span>All News &amp; Calendar</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestNews.map((art) => (
              <article key={art._id} className="jdwa-surface rounded-xl overflow-hidden flex flex-col">
                <img
                  src={safeUrl(art.coverPhoto) || '/images/group-practice.svg'}
                  alt={art.coverPhotoAlt || art.title}
                  loading="lazy"
                  className="w-full h-44 object-cover border-b border-[var(--border-subtle)]"
                />
                <div className="p-5 flex flex-col gap-2 flex-1">
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">
                    {art.category} / {art.displayMonthYear}
                  </span>
                  {art.isDemo && <DemoLabel />}
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">{art.title}</h3>
                  <p className="text-sm text-[var(--text-muted)] flex-1">{art.shortSummary}</p>
                  <Link
                    to={`/news/${art._id}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline pt-2"
                  >
                    <span>Read article</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ACHIEVEMENTS & MEDALS SUMMARY */}
      <section className="jdwa-band py-16 md:py-20 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">03 / EXCELLENCE ON THE MAT</span>
              <h2 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">
                From practice to podium.
              </h2>
            </div>
            <Link to="/achievements" className="jdwa-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm">
              <Medal className="w-4 h-4" />
              <span>Explore Achievements &amp; {stats.awardsCount || 0} Awards</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { label: 'Championships', val: stats.participated ?? 0, color: 'text-[var(--accent)]' },
              { label: 'Gold Medals', val: stats.gold ?? 0, color: 'text-[var(--medal-gold)]' },
              { label: 'Silver Medals', val: stats.silver ?? 0, color: 'text-[var(--medal-silver)]' },
              { label: 'Bronze Medals', val: stats.bronze ?? 0, color: 'text-[var(--medal-bronze)]' },
              { label: 'Total Medals', val: stats.totalMedals ?? 0, color: 'text-[var(--text-primary)]' }
            ].map((s, idx) => (
              <div
                key={s.label}
                className={`jdwa-surface rounded-xl p-5 text-center ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
              >
                <span className={`block font-display text-3xl ${s.color}`}>{s.val}</span>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">{s.label}</span>
              </div>
            ))}
          </div>

          {awardsSummary.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {awardsSummary.map((aw) => (
                <div key={aw._id} className="jdwa-surface-elevated rounded-xl p-4 flex flex-col gap-1">
                  <span className="text-xs font-bold uppercase text-[var(--medal-gold)]">
                    {aw.yearReceived} • {aw.associatedEvent}
                  </span>
                  {aw.isDemo && <DemoLabel />}
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{aw.awardTitle}</h3>
                  <p className="text-sm text-[var(--text-muted)]">Recipient: {aw.recipientName}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* DOJOS & FAQS PREVIEW */}
      <section className="py-16 md:py-20 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">04 / TRAINING CENTRES</span>
            <h2 className="font-display text-3xl text-[var(--text-primary)]">Affiliated Dojos</h2>
            <div className="flex flex-col gap-3">
              {dojos.map((d) => (
                <div key={d._id} className="jdwa-surface rounded-xl p-4 flex flex-col gap-1">
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">{d.centreTag}</span>
                  {d.isDemo && <DemoLabel />}
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{d.name}</h3>
                  <p className="text-sm text-[var(--text-muted)] inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0" />
                    <span>{d.fullAddress}</span>
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{d.headCoachName} • {d.trainingHours}</p>
                </div>
              ))}
            </div>
            <Link to="/dojos" className="jdwa-btn-outline w-fit inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
              <span>View schedules &amp; training sessions</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">05 / QUICK ANSWERS</span>
            <h2 className="font-display text-3xl text-[var(--text-primary)]">Curious About Wushu?</h2>
            <div className="flex flex-col gap-2.5">
              {faqs.map((f, idx) => (
                <details key={f._id} open={idx === 0} className="jdwa-surface rounded-xl px-4 py-3 group">
                  <summary className="flex items-center justify-between cursor-pointer list-none font-semibold text-sm text-[var(--text-primary)] gap-2">
                    <span>{f.question}</span>
                    <ChevronDown className="w-4 h-4 text-[var(--accent)] shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pt-2 text-sm text-[var(--text-muted)]">{f.answer}</p>
                </details>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/faqs" className="jdwa-btn-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
                <HelpCircle className="w-4 h-4" />
                <span>View all FAQs</span>
              </Link>
              <Link to="/community" className="jdwa-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
                <span>Take the Wushu Quiz</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
