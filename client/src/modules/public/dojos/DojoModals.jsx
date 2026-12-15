import { Calendar } from 'lucide-react';
import { Modal } from '../../../shared/Modal.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function DojoModals({ mapDojo, contactDojo, selectedSession, onCloseMap, onCloseContact, onCloseSession }) {
  return (
    <>
      <Modal open={Boolean(mapDojo)} onClose={onCloseMap} eyebrow="DOJO LOCATION MAP" title={mapDojo?.name}>
        {mapDojo && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-[var(--text-muted)]">{mapDojo.fullAddress}</p>
            <div className="w-full h-72 rounded-lg overflow-hidden border border-[var(--border-subtle)]">
              <iframe
                title={`${mapDojo.name} Map`}
                className="w-full h-full border-0"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(mapDojo.mapLocation || '83.98,21.84,84.04,21.88')}&layer=mapnik`}
              />
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(contactDojo)} onClose={onCloseContact} eyebrow="CENTRE CONTACT DETAILS" title={contactDojo?.name}>
        {contactDojo && (
          <div className="flex flex-col gap-2 text-sm text-[var(--text-muted)]">
            <p>
              <strong className="text-[var(--text-primary)]">Head Coach:</strong> {contactDojo.headCoachName}
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">Phone:</strong> {contactDojo.contactPhone}
            </p>
            {contactDojo.contactEmail && (
              <p>
                <strong className="text-[var(--text-primary)]">Email:</strong> {contactDojo.contactEmail}
              </p>
            )}
            <p>
              <strong className="text-[var(--text-primary)]">Address:</strong> {contactDojo.fullAddress}
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">Hours:</strong> {contactDojo.trainingHours}
            </p>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(selectedSession)} onClose={onCloseSession} eyebrow={selectedSession?.status} title={selectedSession?.title}>
        {selectedSession && (
          <div className="flex flex-col gap-4">
            <img
              loading="eager"
              width={1200}
              height={356}
              src={safeUrl(selectedSession.sessionPhoto) || '/images/photos/manilajf9831-06.jpg'}
              alt={selectedSession.title}
              className="w-full h-52 object-contain bg-[var(--bg-band)] rounded-lg"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <p className="p-3 rounded-lg bg-[var(--bg-band)]">
                <Calendar className="w-4 h-4 inline mr-1.5 text-[var(--accent)]" />
                {new Date(selectedSession.sessionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} • {selectedSession.timeWindow}
              </p>
              <p className="p-3 rounded-lg bg-[var(--bg-band)]">
                <strong>Academy:</strong> {selectedSession.academyName}
              </p>
              <p className="p-3 rounded-lg bg-[var(--bg-band)]">
                <strong>Coach:</strong> {selectedSession.assignedCoach}
              </p>
              <p className="p-3 rounded-lg bg-[var(--bg-band)]">
                <strong>Trainees:</strong> {selectedSession.participatingTrainees}
              </p>
            </div>
            <p className="text-sm text-[var(--text-muted)]">{selectedSession.description}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
