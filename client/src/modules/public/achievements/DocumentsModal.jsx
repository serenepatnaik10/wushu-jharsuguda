import { ExternalLink } from 'lucide-react';
import { Modal } from '../../../shared/Modal.jsx';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function DocumentsModal({ docModal, certificates, affiliations, sportsBodies, certSelected, onClose, onSelectCertificate }) {
  return (
    <>
      {/* Documents Modal (Certificates, Affiliations, Sports Bodies) */}
      <Modal
        open={Boolean(docModal) && !certSelected}
        onClose={onClose}
        eyebrow="RECOGNITION DOCUMENTS"
        title={docModal === 'certificates' ? `Certificates (${certificates.length})` : docModal === 'affiliations' ? `Affiliations (${affiliations.length})` : `Sports Bodies (${sportsBodies.length})`}
      >
        {docModal === 'certificates' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {certificates.map((cert) => (
              <button
                key={cert._id}
                type="button"
                onClick={() => {
                  onSelectCertificate(cert);
                }}
                className="p-4 rounded-xl bg-[var(--bg-band)] border-2 border-[var(--border-strong)] text-left flex flex-col gap-1 hover:scale-[1.01] transition-transform"
              >
                <div className="flex justify-between text-xs font-bold text-[var(--accent)]">
                  {cert.certificateCode && <span>{cert.certificateCode}</span>}
                  {cert.isDemo && <DemoLabel />}
                </div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{cert.title}</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {cert.athleteName} • {cert.eventAchievement}
                </p>
              </button>
            ))}
          </div>
        )}

        {docModal === 'affiliations' && (
          <div className="flex flex-col gap-3">
            {affiliations.map((aff) => (
              <div key={aff._id} className="p-4 rounded-xl bg-[var(--bg-band)] border border-[var(--border-subtle)] flex flex-col gap-1">
                <div className="flex justify-between text-xs font-bold text-[var(--accent)]">
                  <span>{aff.affiliationType}</span>
                  <span>{aff.referenceNumber}</span>
                </div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{aff.organisationName}</h3>
                {aff.isDemo && <DemoLabel />}
                <p className="text-xs text-[var(--text-muted)]">{aff.validityPeriod}</p>
                <p className="text-sm text-[var(--text-muted)]">{aff.description}</p>
              </div>
            ))}
          </div>
        )}

        {docModal === 'bodies' && (
          <div className="flex flex-col gap-3">
            {sportsBodies.map((b) => (
              <div key={b._id} className="p-4 rounded-xl bg-[var(--bg-band)] border border-[var(--border-subtle)] flex flex-col gap-1">
                <span className="w-fit px-2 py-0.5 rounded bg-[var(--badge-bg)] text-xs font-bold uppercase text-[var(--accent)]">{b.verificationBadge}</span>
                {b.isDemo && <DemoLabel />}
                <h3 className="text-base font-bold text-[var(--text-primary)]">{b.bodyName}</h3>
                <p className="text-sm text-[var(--text-muted)]">{b.governanceRole}</p>
                <p className="text-xs text-[var(--text-muted)]">{b.governanceNote}</p>
                {b.officialWebsiteUrl && (
                  <a
                    href={safeUrl(b.officialWebsiteUrl) || undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline pt-1"
                  >
                    <span>{b.officialWebsiteUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </>
  );
}
