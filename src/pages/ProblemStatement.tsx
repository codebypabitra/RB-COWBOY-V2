import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArrowRight, Expand, ShieldCheck, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getLenisInstance } from '../components/LenisScroll';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';

const CYAN = '#55FFFF';
const GREEN = '#55FF55';
const GOLD = '#FFAA00';
const RED = '#FF5555';
const PURPLE = '#C77DFF';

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

interface RobomaniaEvent {
  id: 'robo-race' | 'line-follower' | 'robo-sumo' | 'innovation-challenge';
  number: string;
  title: string;
  category: string;
  subtitle: string;
  thumbnail: string;
  accent: string;
  specs: string[];
  description: string;
  bullets: string[];
  arenaFormat: string;
  botLimit: string;
  powerLimit: string;
  scoringNote: string;
}

const ROBOMANIA_EVENTS: RobomaniaEvent[] = [
  {
    id: 'robo-race',
    number: 'Event 01',
    title: 'ROBO RACE',
    category: 'Speed & Terrain Arena',
    subtitle: 'High-Speed Obstacle & All-Terrain Racing',
    thumbnail: ASSETS.eventRoboRace,
    accent: GOLD,
    specs: ['Wired / Wireless', 'Max 30 x 30 cm', '24V DC Cap', 'Timed Heats'],
    description:
      'Build and pilot an agile all-terrain racing robot engineered to clear speed ramps, sharp chicanes, sand pits, bridges, and bump gates in the shortest lap time.',
    bullets: [
      'Max bot footprint 30 cm x 30 cm with high-grip wheels or tracked drive',
      'Wired (min 3 m slack) or RF/Bluetooth wireless manual control allowed',
      'Time penalties apply for boundary touches, skipped obstacles, or hand resets',
      'Top qualifying squads race head-to-head in the grand finale gauntlet',
    ],
    arenaFormat: 'Multi-obstacle speed circuit with elevation ramps, narrow bridges, and sharp bends.',
    botLimit: 'Up to 30 x 30 x 30 cm · Max weight 5 kg',
    powerLimit: 'Up to 24V DC onboard LiPo / SLA battery',
    scoringNote: 'Ranked on net completion time plus obstacle checkpoints cleared minus penalty seconds.',
  },
  {
    id: 'line-follower',
    number: 'Event 02',
    title: 'LINE FOLLOWER',
    category: 'Autonomous Robotics',
    subtitle: 'PID Pathfinding & Intersection Solver',
    thumbnail: ASSETS.eventLineFollower,
    accent: GREEN,
    specs: ['100% Autonomous', 'IR / Optical Array', '25-30 mm Track', 'Dry Run + Sprint'],
    description:
      'Program a self-contained autonomous robot that reads contrasting path lines, decodes acute turns, T-junctions, and grid gaps at peak velocity with zero manual input.',
    bullets: [
      'Purely autonomous control using Arduino, STM32, ESP32, or Raspberry Pi',
      'PID-tuned multi-channel IR or camera sensor array for smooth high-speed turns',
      'Navigates 90-degree bends, cross-overs, dashed gaps, and finish zones',
      'Includes calibration dry run followed by official timed championship sprint',
    ],
    arenaFormat: '25-30 mm black path on white surface (and inverted segments) with checkpoints.',
    botLimit: 'Up to 25 x 25 x 25 cm · Fully untethered autonomous chassis',
    powerLimit: 'Onboard DC battery pack up to 16.8V / 24V DC cap',
    scoringNote: 'Fastest flawless completion with zero manual intervention and maximum checkpoints hit.',
  },
  {
    id: 'robo-sumo',
    number: 'Event 03',
    title: 'ROBO SUMO',
    category: 'Dohyo Combat Duel',
    subtitle: 'Head-to-Head Ring Pushout Battle',
    thumbnail: ASSETS.eventRoboSumo,
    accent: RED,
    specs: ['Circular Dohyo', 'Wedge / Pusher Chassis', 'Kill-Switch Mandatory', 'Best of 3'],
    description:
      'Engineer a high-torque sumobot built for traction, front-wedge leverage, and tactical control to push rivals outside the raised circular Dohyo ring before time runs out.',
    bullets: [
      'High-traction rubber tires and low ground-clearance front scoop/wedge',
      'Zero destructive flame, liquid, magnetic, or entanglement hazards permitted',
      'Mandatory master power cut-off switch verified at PMEC pit scrutiny',
      'Head-to-head 2-minute bouts across knockout rounds until champion crowned',
    ],
    arenaFormat: 'Flat circular steel/wood Dohyo ring with high-contrast boundary border.',
    botLimit: 'Weight class bracket (up to 5 kg) · Fits inside starting zone cube',
    powerLimit: 'Max 24V DC · Insulated wiring & accessible emergency kill-switch',
    scoringNote: 'First bot touching outside the Dohyo ring loses the bout; best of 3 rounds advances.',
  },
  {
    id: 'innovation-challenge',
    number: 'Event 04',
    title: 'THE INNOVATION CHALLENGE',
    category: 'Hardware & Tech Showcase',
    subtitle: 'Working Prototype, IoT & Engineering Expo',
    thumbnail: ASSETS.eventInnovationChallenge,
    accent: CYAN,
    specs: ['Working Prototype', 'Hardware + Code', 'Live Telemetry Demo', 'Jury Pitch'],
    description:
      'Design and demonstrate a practical hardware, robotics, embedded IoT, or full-stack engineering solution tackling challenges in automation, safety, energy, or campus tech.',
    bullets: [
      'Bring a live functioning prototype combining hardware circuitry and software',
      'Open domain across smart agriculture, disaster tech, clean energy & assistive bots',
      'Direct bench power supply & Wi-Fi provided at PMEC exhibition tables',
      'Evaluated on real problem impact, hardware reliability, and live jury Q&A',
    ],
    arenaFormat: 'Dedicated PMEC Innovation Bay booth with live demo table & jury walkthroughs.',
    botLimit: 'Benchtop or portable prototype + optional architecture deck / dashboard',
    powerLimit: '230V AC pit bench socket or safe regulated DC battery supply',
    scoringNote: 'Scored on novelty, working reliability under live inspection, feasibility, and clarity.',
  },
];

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
  const [activeModalEvent, setActiveModalEvent] = useState<RobomaniaEvent | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [checks, setChecks] = useState<{ bot: boolean; code: boolean; team: boolean }>({
    bot: false,
    code: false,
    team: false,
  });
  const modalScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeModalEvent) return;
    if (modalScrollRef.current) {
      modalScrollRef.current.scrollTop = 0;
    }
    const lenis = getLenisInstance();
    lenis?.stop?.();
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModalEvent(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      lenis?.start?.();
    };
  }, [activeModalEvent]);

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
                      {/* Clickable Full-Bleed Event Thumbnail */}
                      <button
                        type="button"
                        onClick={() => setActiveModalEvent(ev)}
                        aria-label={`Inspect ${ev.title} arena brief and rules`}
                        className="ev-thumb-frame relative block w-full cursor-pointer overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55FFFF]"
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
                            <Expand className="h-3 w-3" />
                            <span>Inspect</span>
                          </span>
                        </div>
                      </button>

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
                          {ev.title}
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

                      <div className="ev-inner-panel mt-4 p-4">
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
                        to="/register"
                        className="ww-btn ww-btn-green ev-mc-btn flex-1"
                      >
                        <span>Register Squad</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setActiveModalEvent(ev)}
                        className="ww-btn ww-btn-wood ev-mc-btn"
                      >
                        <span>Arena Rules</span>
                      </button>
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

        {/* Interactive Event Briefing Modal (Portaled for unrestricted viewport scroll & stacking) */}
        {typeof document !== 'undefined' &&
          createPortal(
            <div className="ev-modal-portal text-white">
              <AnimatePresence>
                {activeModalEvent && (
                  <motion.div
                    data-lenis-prevent="true"
                    onWheel={(e) => e.stopPropagation()}
                    onTouchMove={(e) => e.stopPropagation()}
                    className="fixed inset-0 z-[220] flex items-center justify-center overflow-hidden bg-black/85 p-3 backdrop-blur-xs sm:p-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setActiveModalEvent(null)}
                  >
                    <motion.div
                      role="dialog"
                      aria-modal="true"
                      aria-labelledby="event-modal-title"
                      className="ev-card relative flex w-full max-w-4xl flex-col overflow-hidden"
                      style={{ maxHeight: '90dvh' }}
                      initial={{ opacity: 0, scale: 0.96, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: 12 }}
                      transition={{ duration: 0.2 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="ev-card-bar" style={{ background: activeModalEvent.accent }} />

                      <div className="flex shrink-0 items-start justify-between gap-4 border-b-2 border-black/50 px-5 pt-6 pb-4 sm:px-7">
                        <div className="min-w-0">
                          <span
                            className="font-['Press_Start_2P',monospace] text-[10px] uppercase"
                            style={{ color: activeModalEvent.accent }}
                          >
                            {activeModalEvent.number} · {activeModalEvent.category}
                          </span>
                          <h2
                            id="event-modal-title"
                            className="mt-2 font-['Press_Start_2P',monospace] text-base leading-snug text-white [text-shadow:2px_2px_0_#000] sm:text-2xl"
                          >
                            {activeModalEvent.title}
                          </h2>
                          <p className="mt-1 text-lg text-[#cbd5e1]">{activeModalEvent.subtitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveModalEvent(null)}
                          aria-label="Close event details"
                          className="ww-btn ww-btn-red ww-btn-compact grid h-10 w-10 shrink-0 place-items-center p-0"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <div
                        ref={modalScrollRef}
                        tabIndex={0}
                        data-lenis-prevent="true"
                        onWheel={(e) => e.stopPropagation()}
                        onTouchMove={(e) => e.stopPropagation()}
                        style={{ maxHeight: 'calc(90dvh - 13rem)', touchAction: 'pan-y' }}
                        className="ev-modal-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 focus:outline-none sm:p-7"
                      >
                        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
                          <div className="md:col-span-5">
                            <div className="ev-thumb-frame mx-auto aspect-square w-full max-w-[280px] overflow-hidden md:max-w-none">
                              <img
                                src={activeModalEvent.thumbnail}
                                alt={activeModalEvent.title}
                                loading="eager"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={(e) => handleImgErrorRetry(e)}
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </div>

                          <div className="space-y-4 md:col-span-7">
                            <div className="ev-inner-panel p-4">
                              <span
                                className="block font-['Press_Start_2P',monospace] text-[9px] uppercase tracking-wider"
                                style={{ color: activeModalEvent.accent }}
                              >
                                Arena Overview
                              </span>
                              <p className="mt-2 text-xl leading-relaxed text-[#f0f6fc]">
                                {activeModalEvent.description}
                              </p>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div className="ev-inner-panel p-3">
                                <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#FFAA00]">
                                  ARENA FORMAT
                                </span>
                                <p className="mt-1.5 text-lg leading-snug text-[#dbe5ef]">
                                  {activeModalEvent.arenaFormat}
                                </p>
                              </div>
                              <div className="ev-inner-panel p-3">
                                <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#55FFFF]">
                                  SIZE &amp; WEIGHT
                                </span>
                                <p className="mt-1.5 text-lg leading-snug text-[#dbe5ef]">
                                  {activeModalEvent.botLimit}
                                </p>
                              </div>
                              <div className="ev-inner-panel p-3">
                                <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#FF5555]">
                                  POWER SUPPLY
                                </span>
                                <p className="mt-1.5 text-lg leading-snug text-[#dbe5ef]">
                                  {activeModalEvent.powerLimit}
                                </p>
                              </div>
                              <div className="ev-inner-panel p-3">
                                <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#55FF55]">
                                  WIN CONDITION
                                </span>
                                <p className="mt-1.5 text-lg leading-snug text-[#dbe5ef]">
                                  {activeModalEvent.scoringNote}
                                </p>
                              </div>
                            </div>

                            <div
                              className="ev-inner-panel p-4"
                              style={{ '--accent': activeModalEvent.accent } as React.CSSProperties}
                            >
                              <span className="mb-2.5 block font-['Press_Start_2P',monospace] text-[9px] uppercase tracking-wider text-[#55FFFF]">
                                Official Arena Rules
                              </span>
                              <ul className="ev-checklist text-lg text-[#e2eaf2]">
                                {activeModalEvent.bullets.map((b) => (
                                  <li key={b}>{b}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t-2 border-black/60 bg-[#21150d] px-5 py-3.5 sm:px-7">
                        <Link
                          to="/register"
                          onClick={() => setActiveModalEvent(null)}
                          className="ww-btn ww-btn-green ev-mc-btn flex-1 sm:flex-initial"
                        >
                          <span className="sm:hidden">Register Squad</span>
                          <span className="hidden sm:inline">Register for {activeModalEvent.title}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setActiveModalEvent(null)}
                          className="ww-btn ww-btn-wood ev-mc-btn"
                        >
                          Close
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>,
            document.body
          )}

        <Footer />
      </div>
    </MotionConfig>
  );
}
