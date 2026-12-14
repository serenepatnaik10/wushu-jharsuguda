import { ArrowUpRight, ChevronDown, HelpCircle, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DemoLabel } from '../../../shared/DemoLabel.jsx';

export function DojosFaqsPreview({ dojos, faqs, homeRules = {} }) {
  return (
    <>
      {/* DOJOS & FAQS PREVIEW */}
      <section className="py-16 md:py-20 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 flex flex-col gap-4">
            {homeRules.dojosEyebrow && <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">{homeRules.dojosEyebrow}</span>}
            {homeRules.dojosHeading && <h2 className="font-display text-3xl text-[var(--text-primary)]">{homeRules.dojosHeading}</h2>}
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
                  <p className="text-xs text-[var(--text-muted)]">
                    {d.headCoachName} • {d.trainingHours}
                  </p>
                </div>
              ))}
            </div>
            <Link to="/dojos" className="jdwa-btn-outline w-fit inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
              <span>View schedules &amp; training sessions</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-4">
            {homeRules.faqsEyebrow && <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">{homeRules.faqsEyebrow}</span>}
            {homeRules.faqsHeading && <h2 className="font-display text-3xl text-[var(--text-primary)]">{homeRules.faqsHeading}</h2>}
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
              {homeRules.quizLinkLabel && (
                <Link to="/community" className="jdwa-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
                  <span>{homeRules.quizLinkLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
