import { Modal } from '../../../shared/Modal.jsx';
import { safeUrl } from '../../../shared/safeUrl.js';

export function AboutModals({ selectedMember, selectedCoach, onCloseMember, onCloseCoach }) {
  return (
    <>
      <Modal open={Boolean(selectedMember)} onClose={onCloseMember} eyebrow={selectedMember?.designation} title={selectedMember?.fullName}>
        {selectedMember && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <img
                src={safeUrl(selectedMember.profilePhoto) || '/images/photos/styles-mansuria-kung-fu.jpg'}
                alt={selectedMember.fullName}
                loading="lazy"
                decoding="async"
                width={80}
                height={80}
                className="w-20 h-20 rounded-full object-contain bg-[var(--bg-band)] border-2 border-[var(--accent)]"
              />
              <div>
                <p className="text-sm font-semibold text-[var(--accent)]">{selectedMember.designation}</p>
                <p className="text-xs text-[var(--text-muted)]">Age status: {selectedMember.ageStatusNote}</p>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)]">{selectedMember.roleBiography}</p>
            <p className="text-sm text-[var(--text-primary)]">
              <strong>Contact:</strong> {selectedMember.contactInfo}
            </p>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(selectedCoach)} onClose={onCloseCoach} eyebrow={selectedCoach?.designation} title={selectedCoach?.coachName}>
        {selectedCoach && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <img
                src={safeUrl(selectedCoach.coachPhoto) || '/images/photos/street-wushu.jpg'}
                alt={selectedCoach.coachName}
                loading="lazy"
                decoding="async"
                width={80}
                height={80}
                className="w-20 h-20 rounded-full object-contain bg-[var(--bg-band)] border-2 border-[var(--accent)]"
              />
              <div>
                <p className="text-sm font-semibold text-[var(--accent)]">{selectedCoach.coachingExperience}</p>
                <p className="text-xs text-[var(--text-muted)]">{selectedCoach.assignedTrainingCentre}</p>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)]">{selectedCoach.coachingBio}</p>
            {selectedCoach.certificationDetails && (
              <p className="text-xs text-[var(--text-muted)]">
                <strong>Certification:</strong> {selectedCoach.certificationDetails}
              </p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
