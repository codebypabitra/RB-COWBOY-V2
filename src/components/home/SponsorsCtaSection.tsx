import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Handshake, HelpCircle, Mail } from 'lucide-react';
import { EVENT_CONFIG } from '../../config/eventConfig';
import { ASSETS } from '../../lib/assets';

export default function SponsorsCtaSection() {
  const [showFloatingCta, setShowFloatingCta] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowFloatingCta(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <section className="relative border-t border-slate-800/70 bg-[#070b17] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Sponsors & Partners Preview */}
          <div>
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">
                  Sponsors &amp; Partners
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                  Partner with PMEC’s Annual Technical Showcase
                </h2>
              </div>
              <Link
                to="/sponsors"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-white"
              >
                <span>View Partnership Tiers</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {EVENT_CONFIG.sponsorSlots.map((slot) => (
                <div key={slot.id} className="rm-card rounded-2xl p-6">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-blue-300">
                      {slot.tier}
                    </span>
                    <Handshake className="h-4 w-4 text-slate-400" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{slot.name}</h3>
                  <p className="mt-1 font-mono text-xs text-cyan-400">{slot.status}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {slot.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${EVENT_CONFIG.sponsorEmail}?subject=${encodeURIComponent(
                  `${EVENT_CONFIG.name} Sponsorship Inquiry`
                )}`}
                className="ww-btn ww-btn-wood px-5 py-2.5 text-xs"
              >
                <Mail className="h-4 w-4 text-[#ffd24a]" />
                <span>Sponsor Inquiry</span>
              </a>
              <a
                href={ASSETS.brochurePdf}
                target="_blank"
                rel="noopener noreferrer"
                className="ww-btn ww-btn-blue px-5 py-2.5 text-xs"
              >
                <FileText className="h-4 w-4 text-[#ffe6a8]" />
                <span>Event Brochure</span>
              </a>
            </div>
          </div>

          {/* Closing Registration & Help Banner */}
          <div className="rm-glass relative overflow-hidden rounded-3xl p-8 sm:p-12">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-35 blur-[80px]"
              style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.7), transparent 70%)' }}
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-3">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">
                  Ready to Build · Team Size 3–5
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Bring your team to {EVENT_CONFIG.name} at PMEC.
                </h2>
                <p className="text-base text-slate-300">
                  Register your squad online, manage submissions through the Team Dashboard, or
                  browse answers to common questions before kickoff.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link to="/register" className="ww-btn ww-btn-green px-6 py-3.5 text-xs sm:text-sm">
                  <span>Register Team</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/faq" className="ww-btn ww-btn-gold px-5 py-3.5 text-xs sm:text-sm">
                  <HelpCircle className="h-4 w-4" />
                  <span>Read FAQs</span>
                </Link>
                <Link to="/contact" className="ww-btn ww-btn-wood px-5 py-3.5 text-xs sm:text-sm">
                  <span>Contact Coordinators</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Floating Registration CTA (appears after scroll) */}
      {showFloatingCta && (
        <div className="fixed bottom-4 right-4 z-40">
          <Link
            to="/register"
            className="ww-btn ww-btn-green px-5 py-3 text-xs sm:text-sm"
            aria-label="Register team for ROBOMANIA 2K27"
          >
            <span>Register Team</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </>
  );
}
