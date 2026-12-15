import { Award, Check, Copy, Handshake, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DemoLabel } from './DemoLabel.jsx';
import { safeUrl } from './safeUrl.js';
import { useTheme } from './ThemeContext.jsx';

export function Footer({ sponsors = [], association }) {
  const { theme, setTheme } = useTheme();
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef(null);
  const [activePanel, setActivePanel] = useState(null);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const sponsorItems = sponsors.filter((s) => ['Title', 'Gold', 'Supporting Sponsor'].includes(s.category));
  const partnerItems = sponsors.filter((s) => ['Training', 'Community Partner', 'Sports Body'].includes(s.category));

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const activeItems = activePanel === 'sponsors' ? sponsorItems : partnerItems;

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <img src="/images/logo-jdwa.svg" alt="JDWA Logo" loading="lazy" decoding="async" width={36} height={36} className="w-9 h-9 rounded-lg" />
              <span className="font-display text-2xl text-[var(--accent)]">{association?.shortCode || 'JDWA'}</span>
            </div>
            {association?.name && <p className="text-base font-semibold text-[var(--text-primary)]">{association.name}</p>}
            {(association?.district || association?.state) && (
              <p className="text-sm text-[var(--text-muted)]">
                Discipline. Courage. Community.
                <br />
                {[association?.district, association?.state].filter(Boolean).join(', ')}, India.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Explore</h3>
            <ul className="grid grid-cols-2 gap-1.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link to="/" className="hover:text-[var(--accent)]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[var(--accent)]">
                  About us
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-[var(--accent)]">
                  News & Events
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[var(--accent)]">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/achievements" className="hover:text-[var(--accent)]">
                  Achievements
                </Link>
              </li>
              <li>
                <Link to="/community" className="hover:text-[var(--accent)]">
                  Wushu Quiz
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Association</h3>
            <ul className="flex flex-col gap-1.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link to="/dojos" className="hover:text-[var(--accent)]">
                  Training centres & sessions
                </Link>
              </li>
              <li>
                <Link to="/about#members" className="hover:text-[var(--accent)]">
                  Association members & coaches
                </Link>
              </li>
              <li>
                <Link to="/achievements#recognition" className="hover:text-[var(--accent)]">
                  Certificates & affiliations
                </Link>
              </li>
              <li>
                <Link to="/faqs" className="hover:text-[var(--accent)]">
                  Frequently asked questions
                </Link>
              </li>
              <li>
                <Link to="/photo-credits" className="hover:text-[var(--accent)]">
                  Photo Credits
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[var(--accent)]">
                  Contact us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="jdwa-surface-elevated rounded-xl p-6 flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Appearance</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    theme === 'light' ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> Light Mode
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    theme === 'dark' ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" /> Dark Mode
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Share & Supporters</span>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={copyLink} className="jdwa-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs">
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Link copied' : 'Copy website link'}</span>
                </button>
                <button
                  type="button"
                  aria-expanded={activePanel === 'sponsors'}
                  onClick={() => setActivePanel((p) => (p === 'sponsors' ? null : 'sponsors'))}
                  className="jdwa-btn-outline inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs uppercase"
                >
                  <Award className="w-3.5 h-3.5" /> Our Sponsors
                </button>
                <button
                  type="button"
                  aria-expanded={activePanel === 'partners'}
                  onClick={() => setActivePanel((p) => (p === 'partners' ? null : 'partners'))}
                  className="jdwa-btn-outline inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs uppercase"
                >
                  <Handshake className="w-3.5 h-3.5" /> Our Partners
                </button>
              </div>
            </div>
          </div>

          {activePanel && (
            <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-bold text-[var(--accent)]">{activePanel === 'sponsors' ? 'Our Sponsors (Sample / Demo)' : 'Our Partners (Sample / Demo)'}</h4>
                </div>
              </div>
              {activeItems.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">No confirmed entries published yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {activeItems.map((item) => (
                    <article key={item._id || item.name} className="jdwa-surface rounded-lg p-4 flex flex-col gap-1.5">
                      <span className="text-xs font-bold uppercase text-[var(--accent)]">{item.category}</span>
                      {item.isDemo && <DemoLabel />}
                      {safeUrl(item.logo) ? (
                        <img src={safeUrl(item.logo)} alt={`${item.name} logo`} loading="lazy" decoding="async" width={160} height={40} className="h-10 w-auto object-contain self-start" />
                      ) : null}
                      <h5 className="text-sm font-bold text-[var(--text-primary)]">{item.name}</h5>
                      <p className="text-xs text-[var(--text-muted)]">{item.description}</p>
                      {safeUrl(item.websiteLink) && (
                        <a href={safeUrl(item.websiteLink)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[var(--accent)] hover:underline break-all">
                          {item.websiteLink}
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
