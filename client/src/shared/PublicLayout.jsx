import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { apiRequest } from './api.js';
import { Footer } from './Footer.jsx';
import { Lightbox } from './Lightbox.jsx';
import { Modal } from './Modal.jsx';
import { Navbar } from './Navbar.jsx';
import { NewsTicker } from './NewsTicker.jsx';
import { useTheme } from './ThemeContext.jsx';

export function PublicLayout() {
  const [siteData, setSiteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxState, setLightboxState] = useState({ item: null, items: [] });
  const [eventModal, setEventModal] = useState(null);
  const [shareToast, setShareToast] = useState(false);
  const { setTheme } = useTheme();

  useEffect(() => {
    let active = true;
    apiRequest('/api/public/site')
      .then((data) => {
        if (!active) return;
        setSiteData(data);
        try {
          if (!localStorage.getItem('jdwa_theme_mode') && data?.settings?.defaultTheme) {
            setTheme(data.settings.defaultTheme);
          }
        } catch {
          // ignore
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load association website.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [setTheme]);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2500);
    } catch {
      setShareToast(false);
    }
  };

  const openLightbox = (item, items = []) => {
    setLightboxState({ item, items: items.length ? items : [item] });
  };

  const openEventById = (eventId) => {
    const ev = siteData?.fixedEvents?.find((e) => e.id === eventId);
    if (ev) setEventModal(ev);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-6">
        <div className="w-10 h-10 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
        <p className="text-sm text-[var(--text-muted)]">Loading Jharsuguda District Wushu Association…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="font-display text-3xl text-[var(--accent)]">JDWA</h1>
        <p className="text-base text-[var(--text-primary)]">{error}</p>
        <button type="button" onClick={() => window.location.reload()} className="jdwa-btn-primary px-4 py-2 rounded-lg text-sm">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {siteData?.hasDemoContent && (
        <div
          role="status"
          className="bg-[var(--accent)] px-4 py-1.5 text-center text-xs font-semibold text-[var(--accent-contrast)] sm:text-sm"
        >
          This site is showing sample content.
        </div>
      )}
      <Navbar brandName={siteData?.settings?.siteBrandName || 'JDWA'} onCopyShare={handleCopyShare} />
      <NewsTicker items={siteData?.ticker || []} onOpenEvent={openEventById} />

      {shareToast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 jdwa-surface px-4 py-2.5 rounded-lg text-sm font-semibold text-[var(--accent)]"
        >
          Website link copied to clipboard.
        </div>
      )}

      <main className="flex-1">
        <Outlet context={{ siteData, openLightbox, openEventById }} />
      </main>

      <Footer sponsors={siteData?.sponsors || []} association={siteData?.association} />

      <Lightbox
        item={lightboxState.item}
        items={lightboxState.items}
        onSelect={(item) => setLightboxState((s) => ({ ...s, item }))}
        onClose={() => setLightboxState({ item: null, items: [] })}
      />

      <Modal
        open={Boolean(eventModal)}
        onClose={() => setEventModal(null)}
        eyebrow={eventModal ? `${eventModal.status.toUpperCase()} • ${eventModal.category} • FIXED SCHEDULE` : ''}
        title={eventModal?.title}
      >
        {eventModal && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <p className="p-3 rounded-lg bg-[var(--bg-band)] border border-[var(--border-subtle)]">
                <strong>Date &amp; Time:</strong> {eventModal.displayDate} • {eventModal.time}
              </p>
              <p className="p-3 rounded-lg bg-[var(--bg-band)] border border-[var(--border-subtle)]">
                <strong>Venue:</strong> {eventModal.venue}
              </p>
              <p className="p-3 rounded-lg bg-[var(--bg-band)] border border-[var(--border-subtle)] sm:col-span-2">
                <strong>Coach / Organiser:</strong> {eventModal.coach}
              </p>
            </div>
            <p className="text-sm text-[var(--text-muted)]">{eventModal.desc}</p>
            {eventModal.details?.length > 0 && (
              <ul className="flex flex-col gap-1.5 text-sm text-[var(--text-muted)] list-disc pl-5">
                {eventModal.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
