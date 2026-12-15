import { FileCheck, Medal, Shield } from 'lucide-react';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function RecognitionSection({ certificates, affiliations, sportsBodies, partnersSummary, albums, onOpenDocument, openLightbox }) {
  return (
    <>
      {/* Trust & Recognition */}
      <section id="recognition" className="jdwa-band py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">TRUST &amp; RECOGNITION</span>
            <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1">Connected by a common purpose.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <button type="button" onClick={() => onOpenDocument('certificates')} className="jdwa-surface rounded-xl p-6 text-left flex flex-col gap-2 hover:border-[var(--border-strong)]">
              <FileCheck className="w-6 h-6 text-[var(--accent)]" />
              <span className="text-xs font-bold uppercase text-[var(--accent)]">DOCUMENT / 01 • {certificates.length} CERTIFICATES</span>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">Certificates</h3>
              <p className="text-sm text-[var(--text-muted)] flex-1">Achievement, Participation &amp; Training Certificates</p>
              <span className="text-xs font-semibold text-[var(--accent)] pt-2">Review details →</span>
            </button>

            <button type="button" onClick={() => onOpenDocument('affiliations')} className="jdwa-surface rounded-xl p-6 text-left flex flex-col gap-2 hover:border-[var(--border-strong)]">
              <Shield className="w-6 h-6 text-[var(--accent)]" />
              <span className="text-xs font-bold uppercase text-[var(--accent)]">DOCUMENT / 02 • {affiliations.length} RECORDS</span>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">Affiliations</h3>
              <p className="text-sm text-[var(--text-muted)] flex-1">State &amp; District Wushu Association Affiliations</p>
              <span className="text-xs font-semibold text-[var(--accent)] pt-2">Review details →</span>
            </button>

            <button type="button" onClick={() => onOpenDocument('bodies')} className="jdwa-surface rounded-xl p-6 text-left flex flex-col gap-2 hover:border-[var(--border-strong)]">
              <Medal className="w-6 h-6 text-[var(--accent)]" />
              <span className="text-xs font-bold uppercase text-[var(--accent)]">DOCUMENT / 03 • {sportsBodies.length} ORGANISATIONS</span>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">Sports bodies</h3>
              <p className="text-sm text-[var(--text-muted)] flex-1">Sample listings — recognition to be confirmed</p>
              <span className="text-xs font-semibold text-[var(--accent)] pt-2">Review details →</span>
            </button>
          </div>

          {partnersSummary.partnersAndSupportersList && (
            <div className="jdwa-surface rounded-xl p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">PARTNERS &amp; SUPPORTERS</h3>
              <p className="text-sm text-[var(--text-muted)]">{partnersSummary.partnersAndSupportersList}</p>
            </div>
          )}

          {albums.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {albums.slice(0, 6).map((alb) => (
                <button
                  key={alb._id}
                  type="button"
                  onClick={() => openLightbox({ src: alb.photograph, title: alb.title, description: alb.description, alt: alb.altText })}
                  className="jdwa-surface rounded-xl overflow-hidden text-left group"
                >
                  <img
                    src={safeUrl(alb.photograph) || '/images/photos/medal-ceremony.jpg'}
                    alt={alb.altText}
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={320}
                    className="w-full h-40 object-cover group-hover:scale-[1.02] transition-transform"
                  />
                  <div className="p-3">
                    <span className="text-xs font-bold uppercase text-[var(--accent)]">{alb.section}</span>
                    {alb.isDemo && <DemoLabel />}
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{alb.title}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
