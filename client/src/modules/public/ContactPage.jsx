import { ArrowUpRight, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getContact, sendEnquiry } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { Modal } from '../../shared/Modal.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { safeUrl } from '../../shared/safeUrl.js';
import { useAsyncData } from '../../shared/useAsyncData.js';

export function ContactPage() {
  const { siteData } = useOutletContext() || {};
  const seo = siteData?.seo || {};
  const { data, loading, error, retry } = useAsyncData(getContact, []);
  const [mapOpen, setMapOpen] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    enquiryType: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!data) return;
    const firstType = data?.enquiryConfig?.enquiryTypeOptions?.[0] || '';
    setForm((f) => (f.enquiryType ? f : { ...f, enquiryType: firstType }));
  }, [data]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await sendEnquiry(form);
      setFeedback({ type: 'success', text: res.message || data?.enquiryConfig?.successMessage || '' });
      setForm((f) => ({ ...f, fullName: '', email: '', phone: '', message: '' }));
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || '' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || error) {
    return <LoadState loading={loading} error={error} retry={retry} loadingMessage="Loading contact details…" errorMessage="Unable to load contact details. Please try again." />;
  }

  const contact = data?.contact || {};
  const mapConfig = data?.mapConfig || {};
  const formCfg = data?.enquiryConfig || {};
  const socials = (contact.socialProfiles || '').split('\n').filter(Boolean);

  return (
    <section className="py-16">
      <SEOHead title={seo.contactTitle || ''} description={seo.contactDescription || ''} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">LET&apos;S CONNECT</span>
            {contact.sectionHeading && <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">{contact.sectionHeading}</h1>}
            {contact.introPrompt && <p className="text-sm text-[var(--text-muted)] mt-2">{contact.introPrompt}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="text-xs font-bold uppercase text-[var(--accent)]">ASSOCIATION OFFICE</h2>
            <p className="text-sm text-[var(--text-muted)] whitespace-pre-line">{contact.officeDetails}</p>
            {contact.officeHours && <p className="text-xs text-[var(--text-muted)] pt-1">{contact.officeHours}</p>}
          </div>

          {socials.length > 0 && (
            <div className="flex flex-col gap-1">
              <h2 className="text-xs font-bold uppercase text-[var(--accent)]">SOCIAL PROFILES</h2>
              {socials.map((s) => {
                const urlMatch = s.match(/https?:\/\/\S+/);
                const label = s.replace(/https?:\/\/\S+/, '').trim();
                return urlMatch ? (
                  <a key={s} href={safeUrl(urlMatch[0]) || undefined} target="_blank" rel="noreferrer" className="text-sm font-semibold text-[var(--accent)] hover:underline break-all">
                    {label ? `${label} — ` : ''}
                    {urlMatch[0]}
                  </a>
                ) : (
                  <p key={s} className="text-sm text-[var(--text-primary)]">
                    {s}
                  </p>
                );
              })}
            </div>
          )}

          {mapConfig.showMap !== false && (
            <div className="jdwa-surface rounded-xl p-5 flex flex-col gap-2">
              <span className="text-xs font-bold uppercase text-[var(--accent)]">JHARSUGUDA / ODISHA</span>
              {mapConfig.mapSectionHeading && <h3 className="text-lg font-bold text-[var(--text-primary)]">{mapConfig.mapSectionHeading}</h3>}
              {contact.locationCardDetails && <p className="text-sm text-[var(--text-muted)]">{contact.locationCardDetails}</p>}
              {mapConfig.mapButtonLabel && (
                <button type="button" onClick={() => setMapOpen(true)} className="jdwa-btn-outline w-fit inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs mt-1">
                  <MapPin className="w-4 h-4" />
                  <span>{mapConfig.mapButtonLabel}</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 jdwa-surface rounded-xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {formCfg.formHeading && <h2 className="text-2xl font-bold text-[var(--accent)]">{formCfg.formHeading}</h2>}

            {formCfg.fullNameEnabled !== false && (
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-[var(--text-primary)]">Full name</span>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Your name"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                />
              </label>
            )}

            {formCfg.emailEnabled !== false && (
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-[var(--text-primary)]">Email address</span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                />
              </label>
            )}

            {formCfg.phoneEnabled !== false && (
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-[var(--text-primary)]">Phone (optional)</span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Your phone number"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                />
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-[var(--text-primary)]">Enquiry type</span>
              <select
                value={form.enquiryType}
                onChange={(e) => setForm({ ...form, enquiryType: e.target.value })}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
              >
                {(formCfg.enquiryTypeOptions || []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            {formCfg.messageEnabled !== false && (
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-[var(--text-primary)]">Message</span>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can we help?"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                />
              </label>
            )}

            {formCfg.consentNote && <p className="text-xs italic text-[var(--text-muted)]">{formCfg.consentNote}</p>}

            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={submitting} className="jdwa-btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm disabled:opacity-50">
                <span>{submitting ? 'Sending…' : formCfg.submitButtonLabel || ''}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              {feedback.text && (
                <p role="status" className={`text-sm font-semibold ${feedback.type === 'error' ? 'text-rose-500' : 'text-[var(--accent)]'}`}>
                  {feedback.text}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>

      <Modal open={mapOpen} onClose={() => setMapOpen(false)} eyebrow="JHARSUGUDA, ODISHA" title="Association Location Map">
        <div className="w-full h-72 rounded-lg overflow-hidden border border-[var(--border-subtle)]">
          <iframe
            title="Jharsuguda District Wushu Association Map"
            className="w-full h-full border-0"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(mapConfig.mapLocation || '83.98,21.84,84.04,21.88')}&layer=mapnik`}
          />
        </div>
      </Modal>
    </section>
  );
}
