import { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { Modal } from '../../../shared/Modal.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function CertificateModal({ certificate, onClose }) {
  const [certZoom, setCertZoom] = useState(false);
  return (
    <Modal open={Boolean(certificate)} onClose={onClose} eyebrow={certificate?.certificateCode} title={certificate?.title}>
      {certificate && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <button type="button" onClick={onClose} className="text-xs font-semibold text-[var(--accent)] hover:underline">
              ← Back to Certificates
            </button>
            <button type="button" onClick={() => setCertZoom((z) => !z)} className="jdwa-btn-outline inline-flex items-center gap-1 px-3 py-1 rounded text-xs">
              <ZoomIn className="w-3.5 h-3.5" /> {certZoom ? 'Reset Zoom' : 'Zoom'}
            </button>
          </div>
          <div className={`p-6 rounded-xl bg-[var(--bg-band)] border-2 border-[var(--border-strong)] text-center flex flex-col gap-2 transition-transform ${certZoom ? 'scale-105' : ''}`}>
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">JDWA • {certificate.isDemo ? 'DEMO CERTIFICATE' : 'OFFICIAL CERTIFICATE'}</span>
            <h3 className="font-display text-2xl text-[var(--medal-gold)]">{certificate.title}</h3>
            <p className="text-xs text-[var(--text-muted)]">Presented to</p>
            <p className="font-editorial text-xl font-semibold text-[var(--text-primary)]">{certificate.athleteName}</p>
            <p className="text-sm text-[var(--text-muted)]">{certificate.eventAchievement}</p>
            <p className="text-xs text-[var(--accent)]">
              Issued by {certificate.issuingOrganisation} • {new Date(certificate.issueDate).toLocaleDateString('en-IN')}
            </p>
            {certificate.certificateScanFile && (
              <img loading="eager" width={800} height={600} src={safeUrl(certificate.certificateScanFile) || undefined} alt={certificate.title} className="mt-2 max-h-60 mx-auto rounded" />
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
