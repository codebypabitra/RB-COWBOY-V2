import React, { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  FileText,
  MapPin,
  Phone,
  ShieldAlert,
  Trophy,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useToast } from '../components/ToastProvider';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';
import {
  EVENT_COLORS,
  getEventBySlug,
  ROBOMANIA_EVENTS,
} from '../lib/eventsData';

const EASE = [0.22, 1, 0.36, 1] as const;

const PARTICLE_COLORS = [
  EVENT_COLORS.GREEN,
  '#FFFF55',
  EVENT_COLORS.CYAN,
  EVENT_COLORS.GOLD,
  EVENT_COLORS.RED,
];
const PARTICLES = Array.from({ length: 18 }, (_, idx) => ({
  left: (idx * 47 + 11) % 100,
  size: 4 + (idx % 3) * 2,
  duration: 10 + (idx % 5) * 2.4,
  delay: -((idx * 1.6) % 12),
  sway: ((idx % 5) - 2) * 14,
  color: PARTICLE_COLORS[idx % PARTICLE_COLORS.length],
}));

const DETAIL_CSS = `
.evd-page {
  --px: 'Press Start 2P', 'Courier New', monospace;
  --body: 'VT323', 'Courier New', monospace;
  --stone: #2b1c12;
  --stone-hi: #6e4a2e;
  --stone-lo: #160d07;
  font-family: var(--body);
  font-size: 21px;
  line-height: 1.3;
}
.evd-page *, .evd-page *::before, .evd-page *::after { box-sizing: border-box; }
.evd-bg {
  position: fixed; inset: 0; z-index: 0;
  background-color: #121d2c;
  background-size: cover; background-position: center; background-repeat: no-repeat;
}
.evd-shade {
  position: fixed; inset: 0; z-index: 1; pointer-events: none;
  background: radial-gradient(ellipse at center, rgba(0,0,0,0) 24%, rgba(0,0,0,.8) 100%),
              linear-gradient(180deg, rgba(10,15,25,.48) 0%, rgba(5,8,15,.86) 100%);
}
.evd-particles { position: fixed; inset: 0; z-index: 2; pointer-events: none; overflow: hidden; }
.evd-particles span { position: absolute; bottom: -12px; opacity: 0; box-shadow: 0 0 8px currentColor; animation: evd-rise linear infinite; }
@keyframes evd-rise {
  0%   { transform: translate(0, 0); opacity: 0; }
  12%  { opacity: .78; }
  50%  { transform: translate(var(--sway), -55vh); }
  90%  { opacity: .55; }
  100% { transform: translate(calc(var(--sway) * -1), -112vh); opacity: 0; }
}
.evd-card {
  background-color: var(--stone);
  background-image:
    linear-gradient(45deg, rgba(255,255,255,.03) 25%, transparent 25%, transparent 75%, rgba(255,255,255,.03) 75%),
    linear-gradient(45deg, rgba(0,0,0,.18) 25%, transparent 25%, transparent 75%, rgba(0,0,0,.18) 75%);
  background-size: 16px 16px;
  background-position: 0 0, 8px 8px;
  box-shadow: inset 4px 4px 0 var(--stone-hi), inset -4px -4px 0 var(--stone-lo), 0 0 0 3px #000, 8px 10px 0 2px rgba(0,0,0,.6);
}
.evd-card-bar { position: absolute; left: 4px; right: 4px; top: 4px; height: 6px; z-index: 2; }
.evd-inner-panel {
  background: rgba(24, 15, 9, 0.82);
  border: 2px solid #000;
  box-shadow: inset 2px 2px 0 #4c321f, inset -2px -2px 0 #0f0804;
}
.evd-thumb-frame {
  border: 3px solid #000;
  background: #170e09;
  box-shadow: inset 2px 2px 0 rgba(255,220,170,0.22), 0 6px 0 rgba(0,0,0,0.45);
}
.evd-mc-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 46px; padding: 11px 18px; white-space: nowrap;
  font-family: 'Press Start 2P', monospace; font-size: 10px; letter-spacing: 0; text-transform: uppercase; line-height: 1.35; cursor: pointer;
  border-radius: 0;
  transition: background-color 100ms ease, box-shadow 100ms ease;
}
.evd-checklist { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.evd-checklist li { position: relative; padding-left: 22px; line-height: 1.3; }
.evd-checklist li::before { content: '▶'; position: absolute; left: 0; top: 1px; color: var(--accent, #55FFFF); font-size: 0.78rem; }
.evd-xp { height: 12px; background: #0b0b0d; border: 2px solid #000; box-shadow: inset 2px 2px 0 #000; }
.evd-xp-fill { height: 100%; background: linear-gradient(90deg, #b86f18, #f6bd58); }
@media (max-width: 480px) {
  .evd-mc-btn { font-size: 0.64rem; padding: 10px 12px; }
}
`;

export default function EventDetail() {
  const { eventSlug } = useParams<{ eventSlug: string }>();
  const event = getEventBySlug(eventSlug);
  const [imgBroken, setImgBroken] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const { toast } = useToast();

  if (!event) {
    return <Navigate to="/events" replace />;
  }

  const otherEvents = ROBOMANIA_EVENTS.filter((e) => e.slug !== event.slug);
  const maxWeight = Math.max(...event.judgingFocus.map((j) => parseInt(j.weight, 10)));

  const handleCopyPhone = async (name: string, phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(phone);
      toast.success(`${name}'s number (${phone}) copied!`, 'NUMBER COPIED');
      window.setTimeout(() => setCopiedPhone((prev) => (prev === phone ? null : prev)), 1800);
    } catch {
      toast.error('Clipboard blocked. Tap Call to dial directly.', 'COPY FAILED');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="evd-page relative flex min-h-screen flex-col overflow-x-clip text-white"
        style={{ '--accent': event.accent } as React.CSSProperties}
      >
        <style>{DETAIL_CSS}</style>
        <div className="evd-bg" style={{ backgroundImage: `url(${ASSETS.psBg})` }} />
        <div className="evd-shade" />

        <div className="evd-particles" aria-hidden="true">
          {PARTICLES.map((p, idx) => (
            <span
              key={idx}
              style={
                {
                  left: `${p.left}%`,
                  width: p.size,
                  height: p.size,
                  background: p.color,
                  animationDuration: `${p.duration}s`,
                  animationDelay: `${p.delay}s`,
                  '--sway': `${p.sway}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <Navbar />

        <main
          className="relative z-[5] mx-auto w-full max-w-6xl flex-1 px-4 pb-24 sm:px-6 lg:px-8"
          style={{ paddingTop: 'clamp(96px, 13vh, 132px)' }}
        >
          {/* Back Breadcrumb Row */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link to="/events" className="ww-btn ww-btn-wood evd-mc-btn">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Events</span>
            </Link>
            <div className="font-['Press_Start_2P',monospace] text-[10px] uppercase tracking-wider text-[#e6d3bd]">
              <span style={{ color: event.accent }}>{event.number}</span>
              <span className="mx-2 text-white/40">/</span>
              <span>{event.category}</span>
            </div>
          </div>

          {/* Hero Event Brief Card */}
          <motion.section
            className="evd-card relative mb-8 p-5 sm:p-8"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <div className="evd-card-bar" style={{ background: event.accent }} />

            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
              {/* Event Artwork */}
              <div className="lg:col-span-5">
                <div className="evd-thumb-frame mx-auto aspect-square w-full max-w-[380px] overflow-hidden lg:max-w-none">
                  {!imgBroken ? (
                    <img
                      src={event.thumbnail}
                      alt={`${event.title} — ${event.subtitle}`}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => handleImgErrorRetry(e, 3, () => setImgBroken(true))}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                      <span
                        className="font-['Press_Start_2P',monospace] text-sm uppercase"
                        style={{ color: event.accent }}
                      >
                        {event.number}
                      </span>
                      <span className="font-['Press_Start_2P',monospace] text-xl text-white">
                        {event.title}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Event Summary + Key Metadata + Primary CTA */}
              <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
                <div>
                  <span
                    className="block font-['Press_Start_2P',monospace] text-[10px] uppercase tracking-wider"
                    style={{ color: event.accent }}
                  >
                    {event.number} · {event.category}
                  </span>
                  <h1 className="mt-2.5 font-['Press_Start_2P',monospace] text-xl leading-snug text-white [text-shadow:3px_3px_0_#000] sm:text-3xl">
                    {event.title}
                  </h1>
                  <p className="mt-2 text-2xl leading-snug text-[#f6bd58]">{event.subtitle}</p>
                  <p className="mt-3 text-xl leading-relaxed text-[#e8dfd1]">{event.overview}</p>
                </div>

                {/* Key Metrics Strip */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="evd-inner-panel p-3.5">
                    <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#FFAA00]">
                      ENTRY FEE
                    </span>
                    <p className="mt-1.5 font-['Press_Start_2P',monospace] text-sm text-white">
                      ₹{event.feeInr} / Team
                    </p>
                  </div>
                  <div className="evd-inner-panel p-3.5">
                    <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#55FF55]">
                      TEAM SIZE
                    </span>
                    <p className="mt-1.5 flex items-center gap-2 text-xl text-white">
                      <Users className="h-4 w-4 text-[#55FF55]" />
                      <span>{event.teamSizeLabel}</span>
                    </p>
                  </div>
                  <div className="evd-inner-panel p-3.5">
                    <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#55FFFF]">
                      SUBMISSION
                    </span>
                    <p className="mt-1.5 flex items-center gap-2 text-xl text-white">
                      <FileText className="h-4 w-4 text-[#55FFFF]" />
                      <span>{event.requiresAbstract ? 'Abstract Required' : 'Direct Entry'}</span>
                    </p>
                  </div>
                </div>

                {/* Exact Venue Box */}
                <div className="evd-inner-panel p-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#f6bd58]" />
                    <div className="min-w-0">
                      <span className="block font-['Press_Start_2P',monospace] text-[9px] uppercase tracking-wider text-[#f6bd58]">
                        Official Event Venue
                      </span>
                      <p className="mt-1.5 text-xl leading-snug text-white">{event.venue}</p>
                    </div>
                  </div>
                </div>

                {/* Primary Registration CTA */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={`/register/${event.slug}`}
                    className="ww-btn ww-btn-green evd-mc-btn flex-1 sm:flex-initial"
                  >
                    <span>Register for {event.officialName}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#event-coordinators"
                    className="ww-btn ww-btn-wood evd-mc-btn"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Event Coordinators</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Venue & 2 Event Coordinators Section */}
          <section id="event-coordinators" className="mb-8 scroll-mt-28">
            <motion.article
              className="evd-card relative p-5 sm:p-7"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="evd-card-bar" style={{ background: EVENT_COLORS.GOLD }} />

              <div className="flex flex-col justify-between gap-2 border-b-2 border-black/50 pb-4 sm:flex-row sm:items-end">
                <div>
                  <span className="block font-['Press_Start_2P',monospace] text-[10px] uppercase tracking-wider text-[#f6bd58]">
                    Arena Desk &amp; Helpdesk
                  </span>
                  <h2 className="mt-2 font-['Press_Start_2P',monospace] text-base text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                    Venue &amp; Event Coordinators
                  </h2>
                </div>
                <span className="font-['Press_Start_2P',monospace] text-[10px] text-[#55FF55]">
                  PMEC Berhampur
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
                {/* Venue Card */}
                <div className="evd-inner-panel flex flex-col justify-between p-4">
                  <div>
                    <span className="inline-flex items-center gap-2 font-['Press_Start_2P',monospace] text-[9px] uppercase text-[#f6bd58]">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Competition Venue</span>
                    </span>
                    <p className="mt-3 text-2xl leading-snug text-white">{event.venue}</p>
                  </div>
                  <p className="mt-4 border-t border-white/10 pt-2.5 text-lg text-[#d6c2a8]">
                    Report 30 mins before your heat for bot scrutiny &amp; team ID check-in.
                  </p>
                </div>

                {/* 2 Event Coordinators */}
                {event.coordinators.map((coord) => (
                  <div
                    key={coord.phone}
                    className="evd-inner-panel flex flex-col justify-between p-4"
                  >
                    <div>
                      <span
                        className="block font-['Press_Start_2P',monospace] text-[9px] uppercase"
                        style={{ color: event.accent }}
                      >
                        {coord.role}
                      </span>
                      <h3 className="mt-2 font-['Press_Start_2P',monospace] text-sm leading-relaxed text-white">
                        {coord.name}
                      </h3>
                      <p className="mt-1.5 text-2xl tracking-wide text-[#f6bd58]">
                        {coord.displayPhone}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 pt-2">
                      <a
                        href={`tel:+91${coord.phone}`}
                        className="ww-btn ww-btn-green evd-mc-btn flex-1 !min-h-[40px] !py-2 !text-[9px]"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>Call</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyPhone(coord.name, coord.phone)}
                        className="ww-btn ww-btn-wood evd-mc-btn !min-h-[40px] !py-2 !text-[9px]"
                      >
                        {copiedPhone === coord.phone ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedPhone === coord.phone ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.article>
          </section>

          {/* Technical Specifications & Official Rules */}
          <div className="mb-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Arena Specs */}
            <motion.article
              className="evd-card relative p-5 sm:p-7"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="evd-card-bar" style={{ background: event.accent }} />
              <div className="border-b-2 border-black/50 pb-4">
                <span
                  className="block font-['Press_Start_2P',monospace] text-[10px] uppercase"
                  style={{ color: event.accent }}
                >
                  Hardware &amp; Track Standards
                </span>
                <h2 className="mt-2 font-['Press_Start_2P',monospace] text-base text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                  Technical Specifications
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3.5">
                <div className="evd-inner-panel p-3.5">
                  <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#FFAA00]">
                    ARENA FORMAT
                  </span>
                  <p className="mt-1.5 text-xl leading-snug text-[#efe5d8]">{event.arenaFormat}</p>
                </div>
                <div className="evd-inner-panel p-3.5">
                  <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#55FFFF]">
                    SIZE &amp; WEIGHT LIMIT
                  </span>
                  <p className="mt-1.5 text-xl leading-snug text-[#efe5d8]">{event.botLimit}</p>
                </div>
                <div className="evd-inner-panel p-3.5">
                  <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#FF5555]">
                    POWER SUPPLY
                  </span>
                  <p className="mt-1.5 text-xl leading-snug text-[#efe5d8]">{event.powerLimit}</p>
                </div>
                <div className="evd-inner-panel p-3.5">
                  <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#55FF55]">
                    WINNING CONDITION
                  </span>
                  <p className="mt-1.5 text-xl leading-snug text-[#efe5d8]">{event.scoringNote}</p>
                </div>
              </div>
            </motion.article>

            {/* Rules & Disqualification */}
            <motion.article
              className="evd-card relative p-5 sm:p-7"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="evd-card-bar" style={{ background: EVENT_COLORS.RED }} />
              <div className="border-b-2 border-black/50 pb-4">
                <span className="block font-['Press_Start_2P',monospace] text-[10px] uppercase text-[#55FFFF]">
                  Competition Rulebook
                </span>
                <h2 className="mt-2 font-['Press_Start_2P',monospace] text-base text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                  Official Rules &amp; Compliance
                </h2>
              </div>

              <div className="mt-5 space-y-4">
                <div className="evd-inner-panel p-4">
                  <span className="mb-2.5 block font-['Press_Start_2P',monospace] text-[9px] uppercase text-[#55FF55]">
                    Core Arena Rules
                  </span>
                  <ul className="evd-checklist text-xl text-[#efe5d8]">
                    {event.bullets.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>

                <div className="evd-inner-panel p-4">
                  <span className="mb-2.5 inline-flex items-center gap-2 font-['Press_Start_2P',monospace] text-[9px] uppercase text-[#FF5555]">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>Disqualification Grounds</span>
                  </span>
                  <ul
                    className="evd-checklist text-xl text-[#f5d0d0]"
                    style={{ '--accent': EVENT_COLORS.RED } as React.CSSProperties}
                  >
                    {event.disqualificationRules.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.article>
          </div>

          {/* Match Rounds & Judging Criteria */}
          <div className="mb-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Competition Rounds */}
            <motion.article
              className="evd-card relative p-5 sm:p-7"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="evd-card-bar" style={{ background: EVENT_COLORS.GREEN }} />
              <div className="border-b-2 border-black/50 pb-4">
                <span className="block font-['Press_Start_2P',monospace] text-[10px] uppercase text-[#55FF55]">
                  Stage Progression
                </span>
                <h2 className="mt-2 font-['Press_Start_2P',monospace] text-base text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                  Event Rounds &amp; Flow
                </h2>
              </div>

              <div className="mt-5 space-y-3.5">
                {event.rounds.map((round, idx) => (
                  <div key={round.name} className="evd-inner-panel p-4">
                    <span className="block font-['Press_Start_2P',monospace] text-[10px] text-[#f6bd58]">
                      STAGE 0{idx + 1}
                    </span>
                    <h3 className="mt-1.5 font-['Press_Start_2P',monospace] text-xs leading-relaxed text-white">
                      {round.name}
                    </h3>
                    <p className="mt-1.5 text-xl leading-snug text-[#e6d9c8]">{round.summary}</p>
                  </div>
                ))}
              </div>
            </motion.article>

            {/* Judging Weightage */}
            <motion.article
              className="evd-card relative flex flex-col justify-between p-5 sm:p-7"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="evd-card-bar" style={{ background: EVENT_COLORS.CYAN }} />
              <div>
                <div className="flex items-center justify-between gap-2 border-b-2 border-black/50 pb-4">
                  <div>
                    <span className="block font-['Press_Start_2P',monospace] text-[10px] uppercase text-[#55FFFF]">
                      Scoring Rubric
                    </span>
                    <h2 className="mt-2 font-['Press_Start_2P',monospace] text-base text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                      Judging Breakdown
                    </h2>
                  </div>
                  <Trophy className="h-6 w-6 text-[#f6bd58]" />
                </div>

                <div className="mt-5 space-y-3.5">
                  {event.judgingFocus.map((row, idx) => {
                    const pct = parseInt(row.weight, 10);
                    return (
                      <div key={row.label} className="evd-inner-panel p-3.5">
                        <div className="flex items-start justify-between gap-3 text-xl text-[#efe5d8]">
                          <span>
                            <span className="mr-2 font-['Press_Start_2P',monospace] text-[10px] text-[#f6bd58]">
                              0{idx + 1}
                            </span>
                            {row.label}
                          </span>
                          <strong className="shrink-0 font-['Press_Start_2P',monospace] text-xs tabular-nums text-[#f6bd58]">
                            {row.weight}
                          </strong>
                        </div>
                        <div className="evd-xp mt-2">
                          <div
                            className="evd-xp-fill"
                            style={{ width: `${(pct / maxWeight) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-black/50 pt-5">
                <p className="text-xl text-[#e6d9c8]">
                  Ready to compete in {event.officialName}?
                </p>
                <Link
                  to={`/register/${event.slug}`}
                  className="ww-btn ww-btn-green evd-mc-btn"
                >
                  <span>Register Now</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.article>
          </div>

          {/* Explore Other Robomania Events */}
          <section aria-label="Other Robomania Events">
            <div className="evd-card relative p-5 sm:p-7">
              <div className="evd-card-bar" style={{ background: EVENT_COLORS.GOLD }} />
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-black/50 pb-4">
                <h2 className="font-['Press_Start_2P',monospace] text-sm text-white [text-shadow:2px_2px_0_#000] sm:text-lg">
                  Explore Other Arenas
                </h2>
                <Link to="/events" className="ww-btn ww-btn-wood evd-mc-btn !min-h-[38px] !py-2 !text-[9px]">
                  <span>View All 4 Events</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {otherEvents.map((other) => (
                  <div
                    key={other.slug}
                    className="evd-inner-panel flex flex-col justify-between p-4"
                  >
                    <div>
                      <span
                        className="font-['Press_Start_2P',monospace] text-[9px] uppercase"
                        style={{ color: other.accent }}
                      >
                        {other.number} · {other.category}
                      </span>
                      <h3 className="mt-2 font-['Press_Start_2P',monospace] text-xs leading-relaxed text-white">
                        {other.title}
                      </h3>
                      <p className="mt-1.5 text-lg text-[#d6c2a8]">{other.venue}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        to={`/events/${other.slug}`}
                        className="ww-btn ww-btn-wood evd-mc-btn flex-1 !min-h-[38px] !py-2 !text-[9px]"
                      >
                        <span>Details</span>
                      </Link>
                      <Link
                        to={`/register/${other.slug}`}
                        className="ww-btn ww-btn-green evd-mc-btn flex-1 !min-h-[38px] !py-2 !text-[9px]"
                      >
                        <span>Register</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
