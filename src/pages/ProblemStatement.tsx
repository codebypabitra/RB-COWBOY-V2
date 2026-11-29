import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { ArrowRight, MapPin, Phone, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';
import {
  EVENT_COLORS,
  ROBOMANIA_EVENTS,
  RobomaniaEvent,
} from '../lib/eventsData';

const { CYAN, GREEN, GOLD, RED, PURPLE } = EVENT_COLORS;

const EASE = [0.22, 1, 0.36, 1] as const;
const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

const PARTICLE_COLORS = [GREEN, '#FFFF55', CYAN, GOLD, RED, PURPLE];
const PARTICLES = Array.from({ length: 24 }, (_, idx) => ({
  left: (idx * 41 + 7) % 100,
  size: 4 + (idx % 3) * 2,
  duration: 9 + (idx % 6) * 2.2,
  delay: -((idx * 1.4) % 14),
  sway: ((idx % 5) - 2) * 16,
  color: PARTICLE_COLORS[idx % PARTICLE_COLORS.length],
}));

const ARENA_SPECS = [
  {
    number: '01',
    title: 'Bot Size & Weight Scrutiny',
    format: 'SIZE CHECK',
    desc: 'Every Robo Race, Line Follower, and Robo Sumo bot must pass the PMEC dimensional gauge and calibrated digital scale before qualifying.',
    specs: ['30x30 cm Race Box', '5 kg Max Weight', 'Ground Clearance Check'],
  },
  {
    number: '02',
    title: 'Battery & Kill-Switch Gate',
    format: '24V DC MAX',
    desc: 'All onboard battery packs are capped at 24V DC with shrink-wrapped terminals and an external master cut-off switch for instant safety shutdown.',
    specs: ['24V DC Limit', 'Insulated LiPo Pack', 'Kill-Switch Verified'],
  },
  {
    number: '03',
    title: 'Track & Pit Operations',
    format: 'PIT ACCESS',
    desc: '230V AC pit sockets, soldering access, and calibration dry-run slots are allotted by verified Team ID inside PMEC Berhampur arenas.',
    specs: ['25-30 mm IR Line', '230V Pit Power', 'Team ID Verification'],
  },
];

const SAFETY_RULES = [
  {
    severity: 'CRITICAL',
    rule: 'Battery Protection & Cut-Off',
    desc: 'No exposed battery cells or uninsulated terminals. A visible master switch must shut down drive motors within 2 seconds.',
  },
  {
    severity: 'SAFETY',
    rule: 'No Flames, Liquids or RF Jamming',
    desc: 'Heat guns, corrosive sprays, untethered projectiles, floor-damaging adhesives, and RF signal jammers are strictly banned.',
  },
  {
    severity: 'FAIR PLAY',
    rule: 'Original Build & Codebase',
    desc: 'Pre-built commercial toy cars or copied innovation builds will be disqualified during technical scrutiny.',
  },
  {
    severity: 'CONDUCT',
    rule: 'Marshal & Jury Decisions',
    desc: 'Track marshals enforce boundary resets, bout timers, and fair-play timeouts across all four arenas.',
  },
];

const JUDGING_RUBRIC = [
  { label: 'Arena completion time, pushout wins & live demo performance', percentage: '35%' },
  { label: 'Mechanical engineering, chassis stability & traction / build quality', percentage: '20%' },
  { label: 'Control logic, PID calibration, embedded software & architecture', percentage: '20%' },
  { label: 'Originality, problem impact & real-world feasibility', percentage: '15%' },
  { label: 'Wiring safety, 24V compliance & jury Q&A presentation', percentage: '10%' },
];

const READINESS_CHECKLIST = [
  {
    id: 'bot' as const,
    title: 'Bot Hardware, Spare Parts & Safety Check',
    desc: 'Verify bot dimensions, charged spare batteries, backup sensors/wheels, and external power cut-off before PMEC check-in.',
  },
  {
    id: 'code' as const,
    title: 'Firmware, Calibration & Presentation Deck',
    desc: 'Keep your PID sketches, transmitter bindings, circuit schematic, and optional Innovation deck backed up on your Team Dashboard.',
  },
  {
    id: 'team' as const,
    title: 'Squad IDs & Arena Verification Tag',
    desc: 'Carry valid college ID cards for all 2-5 teammates and complete Team Dashboard verification to collect your pit pass.',
  },
];

const EVENTS_CSS = `
.ev-page,
.ev-modal-portal {
  --px: 'Press Start 2P', 'Courier New', monospace;
  --body: 'VT323', 'Courier New', monospace;
  --stone: #2b1c12;
  --stone-hi: #6e4a2e;
  --stone-lo: #160d07;
  font-family: var(--body);
  font-size: 21px;
  line-height: 1.3;
}
.ev-page *, .ev-page *::before, .ev-page *::after,
.ev-modal-portal *, .ev-modal-portal *::before, .ev-modal-portal *::after { box-sizing: border-box; }
.ev-bg {
  position: fixed; inset: 0; z-index: 0;
  background-color: #121d2c;
  background-size: cover; background-position: center; background-repeat: no-repeat;
}
.ev-shade {
  position: fixed; inset: 0; z-index: 1; pointer-events: none;
  background: radial-gradient(ellipse at center, rgba(0,0,0,0) 28%, rgba(0,0,0,.78) 100%),
              linear-gradient(180deg, rgba(10,15,25,.42) 0%, rgba(5,8,15,.82) 100%);
}
.ev-particles { position: fixed; inset: 0; z-index: 2; pointer-events: none; overflow: hidden; }
.ev-particles span { position: absolute; bottom: -12px; opacity: 0; box-shadow: 0 0 8px currentColor; animation: ev-rise linear infinite; }
@keyframes ev-rise {
  0%   { transform: translate(0, 0); opacity: 0; }
  10%  { opacity: .82; }
  50%  { transform: translate(var(--sway), -55vh); }
  90%  { opacity: .6; }
  100% { transform: translate(calc(var(--sway) * -1), -112vh); opacity: 0; }
}
.ev-title {
  font-family: var(--px);
  color: #fff;
  letter-spacing: 0.02em;
  text-shadow: 0 4px 0 #737373, 0 8px 0 #2b2b2b;
  font-size: clamp(1.35rem, 4.4vw, 3rem);
  line-height: 1.25;
}
.ev-card {
  background-color: var(--stone);
  background-image:
    linear-gradient(45deg, rgba(255,255,255,.03) 25%, transparent 25%, transparent 75%, rgba(255,255,255,.03) 75%),
    linear-gradient(45deg, rgba(0,0,0,.18) 25%, transparent 25%, transparent 75%, rgba(0,0,0,.18) 75%);
  background-size: 16px 16px;
  background-position: 0 0, 8px 8px;
  box-shadow: inset 4px 4px 0 var(--stone-hi), inset -4px -4px 0 var(--stone-lo), 0 0 0 3px #000, 8px 10px 0 2px rgba(0,0,0,.6);
}
.ev-card-bar { position: absolute; left: 4px; right: 4px; top: 4px; height: 6px; z-index: 2; }
.ev-thumb-frame {
  border: 3px solid #000;
  background: #170e09;
  box-shadow: inset 2px 2px 0 rgba(255,220,170,0.22), 0 6px 0 rgba(0,0,0,0.45);
}
.ev-inner-panel {
  background: rgba(24, 15, 9, 0.8);
  border: 2px solid #000;
  box-shadow: inset 2px 2px 0 #4c321f, inset -2px -2px 0 #0f0804;
}
.ev-tab {
  display: inline-flex; align-items: center; gap: 6px; padding: 9px 14px; min-height: 40px;
  font-family: 'Press Start 2P', monospace; font-size: 10px; letter-spacing: 0; text-transform: uppercase; line-height: 1.3; white-space: nowrap;
  color: #e6d3bd; text-shadow: 2px 2px 0 rgba(0,0,0,0.6);
  background: #3d291b;
  border: 3px solid #000; border-radius: 0;
  box-shadow: inset 3px 3px 0 #6e4e36, inset -3px -3px 0 #21140b;
  cursor: pointer; transition: background-color 100ms ease, color 100ms ease, box-shadow 100ms ease;
}
.ev-tab:hover { background: #523724; color: #fff8eb; }
.ev-tab[data-active='true'] {
  background: #c97a16;
  border-color: #000; color: #fffaf0; text-shadow: 2px 2px 0 #4a2604;
  box-shadow: inset 3px 3px 0 #f6bd58, inset -3px -3px 0 #7a4408, 0 0 0 3px #ffe07d;
}
.ev-mc-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 44px; padding: 10px 18px; white-space: nowrap;
  font-family: 'Press Start 2P', monospace; font-size: 10px; letter-spacing: 0; text-transform: uppercase; line-height: 1.35; cursor: pointer;
  border-radius: 0;
  transition: background-color 100ms ease, box-shadow 100ms ease;
}
.ev-checklist { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.ev-checklist li { position: relative; padding-left: 20px; line-height: 1.25; }
.ev-checklist li::before { content: '▶'; position: absolute; left: 0; top: 1px; color: var(--accent, #55FFFF); font-size: 0.78rem; }
.ev-xp { height: 12px; background: #0b0b0d; border: 2px solid #000; box-shadow: inset 2px 2px 0 #000; }
.ev-xp-fill { height: 100%; background: linear-gradient(90deg, #00aaaa, #55ffff); }
.ev-modal-scroll {
  scrollbar-width: thin;
  scrollbar-color: #55FFFF #11131a;
  scrollbar-gutter: stable;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}
.ev-modal-scroll::-webkit-scrollbar { width: 12px; }
.ev-modal-scroll::-webkit-scrollbar-track { background: #11131a; border-left: 2px solid #000; }
.ev-modal-scroll::-webkit-scrollbar-thumb { background: #55FFFF; border: 2px solid #000; }
@media (max-width: 480px) {
  .ev-tab { font-size: 0.62rem; padding: 8px 10px; }
  .ev-mc-btn { font-size: 0.66rem; padding: 10px 12px; }
}
`;

export default function ProblemStatement() {
  const [selectedFilter, setSelectedFilter] = useState<'all' | RobomaniaEvent['id']>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [checks, setChecks] = useState<{ bot: boolean; code: boolean; team: boolean }>({
    bot: false,
    code: false,
    team: false,
  });

  const visibleEvents =
    selectedFilter === 'all' ? ROBOMANIA_EVENTS : ROBOMANIA_EVENTS.filter((ev) => ev.id === selectedFilter);

  const maxRubricPct = Math.max(...JUDGING_RUBRIC.map((r) => parseInt(r.percentage, 10)));

  return (
    <MotionConfig reducedMotion="user">
      <div className="ev-page relative flex min-h-screen flex-col overflow-x-clip text-white">
        <style>{EVENTS_CSS}</style>
        <div className="ev-bg" style={{ backgroundImage: `url(${ASSETS.psBg})` }} />
        <div className="ev-shade" />

        <div className="ev-particles" aria-hidden="true">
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
          style={{ paddingTop: 'clamp(96px, 13vh, 135px)' }}
        >
          {/* Page Header */}
          <header className="relative mb-8 text-center sm:mb-12">
            <h1 className="ev-title m-0 mx-auto max-w-4xl [text-wrap:balance]">
              ROBOMANIA EVENTS
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-xl leading-snug text-[#d4efff] [text-shadow:2px_2px_0_#000] sm:text-2xl">
              Four official competitions — build for speed, autonomous precision, ring power, or real-world engineering impact.
            </p>

            {/* Interactive Filter & Quick Navigation Tabs */}
            <div
              className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
              role="toolbar"
              aria-label="Filter events or jump to rules"
            >
              <button
                type="button"
                data-active={selectedFilter === 'all'}
                onClick={() => setSelectedFilter('all')}
                className="ev-tab"
              >
                All 4 Events
              </button>
              {ROBOMANIA_EVENTS.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  data-active={selectedFilter === ev.id}
                  onClick={() => setSelectedFilter(ev.id)}
                  className="ev-tab"
                >
                  {ev.title}
                </button>
              ))}
              <button
                type="button"
                onClick={() => document.getElementById('arena-specs')?.scrollIntoView({ behavior: 'smooth' })}
                className="ev-tab border-[#FFAA00]/60 text-[#FFAA00]"
              >
                Specs &amp; Safety
              </button>
            </div>
          </header>

          {/* 4 Official Events Grid */}
          <section aria-label="Official Robomania Events" className="mb-14">
            <div
              className={`grid gap-6 lg:gap-8 ${
                visibleEvents.length === 1 ? 'mx-auto max-w-2xl grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
              }`}
            >
              {visibleEvents.map((ev, idx) => {
                const imgBroken = Boolean(failedImages[ev.id]);
                return (
                  <motion.article
                    key={ev.id}
                    className="ev-card group relative flex min-w-0 flex-col justify-between p-5 sm:p-6"
                    style={{ '--accent': ev.accent } as React.CSSProperties}
                    variants={CARD_VARIANTS}
                    initial="hidden"
                    animate="show"
                    transition={{ delay: 0.05 * idx }}
                  >
                    <div className="ev-card-bar" style={{ background: ev.accent }} />

                    <div>
                      {/* Clickable Full-Bleed Event Thumbnail -> Full Event Detail Page */}
                      <Link
                        to={`/events/${ev.slug}`}
                        aria-label={`Open full details for ${ev.title}`}
                        className="ev-thumb-frame relative block w-full overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55FFFF]"
                      >
                        <div className="relative aspect-square w-full overflow-hidden bg-[#160e08]">
                          {!imgBroken ? (
                            <img
                              src={ev.thumbnail}
                              alt={`${ev.title} — ${ev.subtitle}`}
                              loading="eager"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={(e) =>
                                handleImgErrorRetry(e, 3, () =>
                                  setFailedImages((prev) => ({ ...prev, [ev.id]: true }))
                                )
                              }
                              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                              <span
                                className="font-['Press_Start_2P',monospace] text-sm uppercase"
                                style={{ color: ev.accent }}
                              >
                                {ev.number}
                              </span>
                              <span className="font-['Press_Start_2P',monospace] text-xl text-white">
                                {ev.title}
                              </span>
                            </div>
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent"
                          />
                          <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 border-2 border-black bg-[#21150d]/90 px-2.5 py-1.5 font-['Press_Start_2P',monospace] text-[9px] text-white shadow-[2px_2px_0_#000] transition-colors group-hover:border-[#f6bd58] group-hover:text-[#f6bd58]">
                            <span>Full Details</span>
                            <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </Link>

                      {/* Unboxed Metadata Kicker & Title */}
                      <div className="mt-5">
                        <div className="flex flex-wrap items-center gap-2 font-['Press_Start_2P',monospace] text-[10px] uppercase tracking-wider">
                          <span style={{ color: ev.accent }}>{ev.number}</span>
                          <span className="text-slate-500" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-slate-300">{ev.category}</span>
                        </div>

                        <h2 className="mt-2.5 font-['Press_Start_2P',monospace] text-lg leading-snug text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                          <Link
                            to={`/events/${ev.slug}`}
                            className="transition-colors hover:text-[#f6bd58]"
                          >
                            {ev.title}
                          </Link>
                        </h2>
                        <p className="mt-1 text-lg text-[#cbd5e1]">{ev.subtitle}</p>

                        {/* Clean Unboxed Technical Specs Strip */}
                        <p className="mt-3 border-y border-white/15 py-2 text-base tracking-wide text-[#94a3b8]">
                          {ev.specs.map((spec, i) => (
                            <React.Fragment key={spec}>
                              {i > 0 && (
                                <span className="mx-2 text-slate-600" aria-hidden="true">
                                  ·
                                </span>
                              )}
                              <span className="text-[#e2e8f0]">{spec}</span>
                            </React.Fragment>
                          ))}
                        </p>
                      </div>

                      {/* Venue & 2 Event Coordinators */}
                      <div className="ev-inner-panel mt-4 space-y-3 p-4">
                        <div className="flex items-start gap-2.5">
                          <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#f6bd58]" />
                          <div className="min-w-0">
                            <span className="block font-['Press_Start_2P',monospace] text-[8px] uppercase text-[#f6bd58]">
                              Venue
                            </span>
                            <p className="mt-0.5 text-lg leading-snug text-[#f3e6d3]">{ev.venue}</p>
                          </div>
                        </div>

                        <div className="border-t border-white/10 pt-2.5">
                          <span className="mb-1.5 flex items-center gap-1.5 font-['Press_Start_2P',monospace] text-[8px] uppercase text-[#55FF55]">
                            <Phone className="h-3 w-3" />
                            <span>Event Coordinators</span>
                          </span>
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {ev.coordinators.map((coord) => (
                              <div
                                key={coord.phone}
                                className="flex flex-col text-base leading-tight text-[#e6d9c8]"
                              >
                                <span className="text-white">{coord.name}</span>
                                <a
                                  href={`tel:+91${coord.phone}`}
                                  className="text-[#f6bd58] hover:underline"
                                >
                                  {coord.displayPhone}
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="ev-inner-panel mt-3 p-4">
                        <ul className="ev-checklist text-lg text-[#d4dde7]">
                          {ev.bullets.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Action Row */}
                    <div className="mt-5 flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        to={`/register/${ev.slug}`}
                        className="ww-btn ww-btn-green ev-mc-btn flex-1"
                      >
                        <span>Register</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        to={`/events/${ev.slug}`}
                        className="ww-btn ww-btn-wood ev-mc-btn"
                      >
                        <span>Event Details</span>
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>

          {/* Arena Specs & Mandatory Scrutiny */}
          <section id="arena-specs" className="mb-12 scroll-mt-28">
            <motion.article
              className="ev-card relative p-6 sm:p-8"
              variants={CARD_VARIANTS}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
            >
              <div className="ev-card-bar" style={{ background: GOLD }} />
              <div className="flex flex-col justify-between gap-3 border-b-2 border-black/50 pb-4 sm:flex-row sm:items-end">
                <div>
                  <span className="block font-['Press_Start_2P',monospace] text-[10px] tracking-wider text-[#FFAA00]">
                    Pre-Match Standards
                  </span>
                  <h2 className="mt-2 font-['Press_Start_2P',monospace] text-lg text-white [text-shadow:2px_2px_0_#000] sm:text-2xl">
                    Arena Specs &amp; Bot Scrutiny
                  </h2>
                </div>
                <span className="font-['Press_Start_2P',monospace] text-[10px] text-[#55FF55]">
                  PMEC Robotics Verification
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {ARENA_SPECS.map((spec) => (
                  <div key={spec.number} className="ev-inner-panel flex flex-col justify-between p-4">
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2 font-['Press_Start_2P',monospace] text-[10px]">
                        <span className="text-[#FFAA00]">{spec.number}</span>
                        <span className="text-[#55FFFF]">{spec.format}</span>
                      </div>
                      <h3 className="font-['Press_Start_2P',monospace] text-xs leading-relaxed text-white">
                        {spec.title}
                      </h3>
                      <p className="mt-2 text-lg leading-snug text-[#d4dde7]">{spec.desc}</p>
                    </div>
                    <p className="mt-4 border-t border-white/10 pt-2.5 text-base text-[#ffd27d]">
                      {spec.specs.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>

              {/* Mandatory Safety Directives */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {SAFETY_RULES.map((item, idx) => (
                  <div key={item.rule} className="ev-inner-panel p-4">
                    <div className="mb-2 flex items-center justify-between gap-2 font-['Press_Start_2P',monospace] text-[9px]">
                      <span className="text-[#FF5555]">{item.severity}</span>
                      <span className="text-[#FFAAAA]">Rule 0{idx + 1}</span>
                    </div>
                    <h4 className="font-['Press_Start_2P',monospace] text-xs leading-relaxed text-white">
                      {item.rule}
                    </h4>
                    <p className="mt-1.5 text-lg leading-snug text-[#dfd5d5]">{item.desc}</p>
                  </div>
                ))}
              </div>
            </motion.article>
          </section>

          {/* Judging Criteria & Readiness Checklist */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Judging Weightage */}
            <motion.article
              className="ev-card relative p-6 sm:p-8"
              variants={CARD_VARIANTS}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
            >
              <div className="ev-card-bar" style={{ background: CYAN }} />
              <div className="flex items-center justify-between gap-3 border-b-2 border-black/50 pb-4">
                <div>
                  <span className="block font-['Press_Start_2P',monospace] text-[10px] text-[#55FFFF]">
                    Scoring Weightage
                  </span>
                  <h2 className="mt-2 font-['Press_Start_2P',monospace] text-lg text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                    Judging Criteria
                  </h2>
                </div>
                <span className="font-['Press_Start_2P',monospace] text-[10px] text-[#55FFFF]">100%</span>
              </div>

              <div className="mt-5 space-y-4">
                {JUDGING_RUBRIC.map((row, idx) => {
                  const pct = parseInt(row.percentage, 10);
                  return (
                    <div key={row.label} className="ev-inner-panel p-3.5">
                      <div className="flex items-start justify-between gap-3 text-lg text-[#e8eef5]">
                        <span>
                          <span className="mr-2 font-['Press_Start_2P',monospace] text-[10px] text-[#55FFFF]">
                            0{idx + 1}
                          </span>
                          {row.label}
                        </span>
                        <strong className="shrink-0 font-['Press_Start_2P',monospace] text-xs tabular-nums text-[#55FFFF]">
                          {row.percentage}
                        </strong>
                      </div>
                      <div className="ev-xp mt-2">
                        <div className="ev-xp-fill" style={{ width: `${(pct / maxRubricPct) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.article>

            {/* Interactive Readiness Checklist */}
            <motion.article
              className="ev-card relative p-6 sm:p-8"
              variants={CARD_VARIANTS}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
            >
              <div className="ev-card-bar" style={{ background: GREEN }} />
              <div className="flex items-center justify-between gap-3 border-b-2 border-black/50 pb-4">
                <div>
                  <span className="block font-['Press_Start_2P',monospace] text-[10px] text-[#55FF55]">
                    Pre-Event Verification
                  </span>
                  <h2 className="mt-2 font-['Press_Start_2P',monospace] text-lg text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                    Squad Checklist
                  </h2>
                </div>
                <ShieldCheck className="h-6 w-6 text-[#55FF55]" aria-hidden="true" />
              </div>

              <div className="mt-5 space-y-3.5">
                {READINESS_CHECKLIST.map((item) => {
                  const done = checks[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setChecks((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                      aria-pressed={done}
                      className={`block w-full cursor-pointer border-2 p-4 text-left transition-colors ${
                        done
                          ? 'border-[#d99326] bg-[#3a2612]'
                          : 'border-black bg-[#1a1009]/70 hover:border-[#d99326]/60'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border-2 font-['Press_Start_2P',monospace] text-[10px] ${
                            done
                              ? 'border-[#d99326] bg-[#d99326] text-black'
                              : 'border-white/40 bg-[#160e08]/80 text-transparent'
                          }`}
                        >
                          ✔
                        </span>
                        <div className="min-w-0">
                          <h3
                            className={`font-['Press_Start_2P',monospace] text-xs leading-relaxed ${
                              done ? 'text-[#f6bd58]' : 'text-white'
                            }`}
                          >
                            {item.title}
                          </h3>
                          <p className="mt-1 text-lg leading-snug text-[#cfd8d2]">{item.desc}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-black/50 pt-5">
                <p className="text-lg text-[#d4dde7]">
                  Ready to enter one or more arenas with your squad?
                </p>
                <Link to="/register" className="ww-btn ww-btn-green ev-mc-btn">
                  <span>Register Your Team</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.article>
          </div>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
