import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArrowRight, Code2, Copy, Expand, ExternalLink, Github, Linkedin, Mail, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getLenisInstance } from '../components/LenisScroll';
import { useToast } from '../components/ToastProvider';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';

type DevTrack = 'all' | 'fullstack' | 'frontend' | 'backend' | 'design';

interface WebDevMember {
  id: string;
  slot: string;
  track: Exclude<DevTrack, 'all'>;
  name: string;
  role: string;
  branch: string;
  handle: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  avatar: string;
  accent: string;
  stack: string[];
  summary: string;
  highlights: string[];
  ownedModules: string;
  favoriteBiome: string;
}

const WEBDEV_MEMBERS: WebDevMember[] = [
  {
    id: 'subham-rout',
    slot: 'Builder 01',
    track: 'fullstack',
    name: 'Subham Rout',
    role: 'Lead Full-Stack Architect',
    branch: 'B.Tech CSE · Final Year',
    handle: '@subham-dev',
    email: 'robomania@pmec.ac.in',
    githubUrl: 'https://github.com/',
    linkedinUrl: 'https://www.linkedin.com/school/parala-maharaja-engineering-college/',
    avatar: ASSETS.devLeadArchitect,
    accent: '#55FF55',
    stack: ['React 19', 'TypeScript', 'Apps Script', 'REST APIs'],
    summary:
      'Engineered the core ROBOMANIA 2K27 web architecture, squad onboarding flows, and real-time Google Sheets & Drive verification pipeline.',
    highlights: [
      'Designed end-to-end team registration, login session tokens & password reset workflows',
      'Built admin verification workbench with instant CSV export and payment proof preview',
      'Coordinated deployment routing, state persistence, and error-resilient API handling',
    ],
    ownedModules: 'App Architecture · Team Registration · Admin & Dashboard APIs',
    favoriteBiome: 'Emerald Overworld Hub',
  },
  {
    id: 'ananya-sahoo',
    slot: 'Builder 02',
    track: 'frontend',
    name: 'Ananya Sahoo',
    role: 'Frontend & Motion Engineer',
    branch: 'B.Tech CSE · 3rd Year',
    handle: '@ananya-ui',
    email: 'robomania@pmec.ac.in',
    githubUrl: 'https://github.com/',
    linkedinUrl: 'https://www.linkedin.com/school/parala-maharaja-engineering-college/',
    avatar: ASSETS.devFrontendBuilder,
    accent: '#55FFFF',
    stack: ['React', 'Tailwind v4', 'Framer Motion', 'Lenis'],
    summary:
      'Built the smooth scroll parallax world, interactive hanging wooden sign navbar, rulebook page-flipper, and responsive biome transitions.',
    highlights: [
      'Implemented frame-synced hero scroll canvas and animated schedule minecart timeline',
      'Crafted accessible modal portals, global retro toast notifications, and FAQ drawer',
      'Optimized mobile touch scrolling and GPU-composited hover animations across routes',
    ],
    ownedModules: 'Scroll Hero Canvas · Interactive Rulebook · Retro Toast System',
    favoriteBiome: 'Amethyst Geode Chamber',
  },
  {
    id: 'bibek-panda',
    slot: 'Builder 03',
    track: 'backend',
    name: 'Bibek Panda',
    role: 'Backend & Cloud Engineer',
    branch: 'B.Tech ETC · 3rd Year',
    handle: '@bibek-cloud',
    email: 'robomania@pmec.ac.in',
    githubUrl: 'https://github.com/',
    linkedinUrl: 'https://www.linkedin.com/school/parala-maharaja-engineering-college/',
    avatar: ASSETS.devBackendEngineer,
    accent: '#FFAA00',
    stack: ['Google Apps Script', 'Sheets DB', 'Drive API', 'Node.js'],
    summary:
      'Architected the serverless data layer handling team rosters, payment screenshot uploads, contact inquiries, and automated spreadsheet syncing.',
    highlights: [
      'Configured automated schema validation and inquiry logging into Google Sheets',
      'Built secure Drive screenshot upload pipeline with file size & MIME verification',
      'Implemented team roster management for 2 to 5 squad members per event track',
    ],
    ownedModules: 'Apps Script Backend · Payment Proof Storage · Contact Inquiry Sync',
    favoriteBiome: 'Redstone Furnace Vault',
  },
  {
    id: 'priyanka-dash',
    slot: 'Builder 04',
    track: 'design',
    name: 'Priyanka Dash',
    role: 'UI & Voxel Craft Designer',
    branch: 'B.Tech CSE · 2nd Year',
    handle: '@priyanka-px',
    email: 'robomania@pmec.ac.in',
    githubUrl: 'https://github.com/',
    linkedinUrl: 'https://www.linkedin.com/school/parala-maharaja-engineering-college/',
    avatar: ASSETS.devPixelDesigner,
    accent: '#C77DFF',
    stack: ['Pixel Typography', 'Minecraft CSS', 'UI Systems', 'SVG Cursors'],
    summary:
      'Shaped the unified Minecraft visual language across parchment rulebooks, stone beveled cards, custom diamond/torch cursors, and event artwork.',
    highlights: [
      'Designed bespoke stone bevel tokens, parchment panels, and dual pixel cursors',
      'Curated showcase layouts for the 4 official ROBOMANIA arenas and sponsor frames',
      'Balanced WCAG legibility across Press Start 2P headlines and VT323 body text',
    ],
    ownedModules: 'Visual Design System · Event Arena Cards · Custom Pixel Cursors',
    favoriteBiome: 'Cherry Blossom Sunset',
  },
];

const ARCHITECTURE_PILLARS = [
  {
    number: '01',
    title: 'Crafted Frontend Stack',
    meta: 'React 19 · TypeScript · Tailwind v4',
    desc: 'Modular typed components styled with custom pixel stone bevels, custom diamond/torch cursors, and responsive layouts across every screen.',
  },
  {
    number: '02',
    title: 'Smooth Motion & Worlds',
    meta: 'Motion · Lenis · Layered Parallax',
    desc: 'Frame-driven hero sequences, floating island layers, animated minecart schedules, and GPU-composited transitions tuned for 60fps clarity.',
  },
  {
    number: '03',
    title: 'Live Fest Operations',
    meta: 'Apps Script · Sheets · Drive Storage',
    desc: 'Zero-downtime squad registration, 2–5 member roster editing, payment receipt uploads, contact inbox logging, and admin review tools.',
  },
];

const PARTICLE_COLORS = ['#55FF55', '#FFFF55', '#55FFFF', '#FFAA00', '#C77DFF'];
const PARTICLES = Array.from({ length: 22 }, (_, idx) => ({
  left: (idx * 43 + 9) % 100,
  size: 4 + (idx % 3) * 2,
  duration: 9 + (idx % 5) * 2.4,
  delay: -((idx * 1.5) % 12),
  sway: ((idx % 5) - 2) * 15,
  color: PARTICLE_COLORS[idx % PARTICLE_COLORS.length],
}));

const EASE = [0.22, 1, 0.36, 1] as const;
const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

const TEAM_CSS = `
.wd-page,
.wd-modal-portal {
  --px: 'Press Start 2P', 'Courier New', monospace;
  --body: 'VT323', 'Courier New', monospace;
  --stone: #2b1c12;
  --stone-hi: #6e4a2e;
  --stone-lo: #160d07;
  font-family: var(--body);
  font-size: 21px;
  line-height: 1.3;
}
.wd-page *, .wd-page *::before, .wd-page *::after,
.wd-modal-portal *, .wd-modal-portal *::before, .wd-modal-portal *::after { box-sizing: border-box; }
.wd-bg {
  position: fixed; inset: 0; z-index: 0;
  background-color: #101926;
  background-size: cover; background-position: center; background-repeat: no-repeat;
}
.wd-shade {
  position: fixed; inset: 0; z-index: 1; pointer-events: none;
  background: radial-gradient(ellipse at center, rgba(0,0,0,0) 24%, rgba(0,0,0,.8) 100%),
              linear-gradient(180deg, rgba(8,12,22,.46) 0%, rgba(5,8,14,.86) 100%);
}
.wd-particles { position: fixed; inset: 0; z-index: 2; pointer-events: none; overflow: hidden; }
.wd-particles span { position: absolute; bottom: -12px; opacity: 0; box-shadow: 0 0 8px currentColor; animation: wd-rise linear infinite; }
@keyframes wd-rise {
  0%   { transform: translate(0, 0); opacity: 0; }
  12%  { opacity: .8; }
  50%  { transform: translate(var(--sway), -55vh); }
  90%  { opacity: .55; }
  100% { transform: translate(calc(var(--sway) * -1), -112vh); opacity: 0; }
}
.wd-title {
  font-family: var(--px);
  color: #fff;
  letter-spacing: 0.02em;
  text-shadow: 0 4px 0 #737373, 0 8px 0 #2b2b2b;
  font-size: clamp(1.35rem, 4.4vw, 3rem);
  line-height: 1.25;
}
.wd-card {
  background-color: var(--stone);
  background-image:
    linear-gradient(45deg, rgba(255,255,255,.03) 25%, transparent 25%, transparent 75%, rgba(255,255,255,.03) 75%),
    linear-gradient(45deg, rgba(0,0,0,.18) 25%, transparent 25%, transparent 75%, rgba(0,0,0,.18) 75%);
  background-size: 16px 16px;
  background-position: 0 0, 8px 8px;
  box-shadow: inset 4px 4px 0 var(--stone-hi), inset -4px -4px 0 var(--stone-lo), 0 0 0 3px #000, 8px 10px 0 2px rgba(0,0,0,.6);
}
.wd-card-bar { position: absolute; left: 4px; right: 4px; top: 4px; height: 6px; z-index: 2; }
.wd-thumb-frame {
  border: 3px solid #000;
  background: #170e09;
  box-shadow: inset 2px 2px 0 rgba(255,220,170,0.22), 0 6px 0 rgba(0,0,0,0.45);
}
.wd-inner-panel {
  background: rgba(24, 15, 9, 0.8);
  border: 2px solid #000;
  box-shadow: inset 2px 2px 0 #4c321f, inset -2px -2px 0 #0f0804;
}
.wd-tab {
  display: inline-flex; align-items: center; gap: 6px; padding: 9px 14px; min-height: 40px;
  font-family: 'Press Start 2P', monospace; font-size: 10px; letter-spacing: 0; text-transform: uppercase; line-height: 1.3; white-space: nowrap;
  color: #e6d3bd; text-shadow: 2px 2px 0 rgba(0,0,0,0.6);
  background: #3d291b;
  border: 3px solid #000; border-radius: 0;
  box-shadow: inset 3px 3px 0 #6e4e36, inset -3px -3px 0 #21140b;
  cursor: pointer; transition: background-color 100ms ease, color 100ms ease, box-shadow 100ms ease;
}
.wd-tab:hover { background: #523724; color: #fff8eb; }
.wd-tab[data-active='true'] {
  background: #c97a16;
  border-color: #000; color: #fffaf0; text-shadow: 2px 2px 0 #4a2604;
  box-shadow: inset 3px 3px 0 #f6bd58, inset -3px -3px 0 #7a4408, 0 0 0 3px #ffe07d;
}
.wd-mc-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 44px; padding: 10px 16px; white-space: nowrap;
  font-family: 'Press Start 2P', monospace; font-size: 10px; letter-spacing: 0; text-transform: uppercase; line-height: 1.35; cursor: pointer;
  border-radius: 0;
  transition: background-color 100ms ease, box-shadow 100ms ease;
}
.wd-checklist { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.wd-checklist li { position: relative; padding-left: 20px; line-height: 1.25; }
.wd-checklist li::before { content: '▶'; position: absolute; left: 0; top: 1px; color: var(--accent, #55FF55); font-size: 0.78rem; }
.wd-modal-scroll {
  scrollbar-width: thin;
  scrollbar-color: #55FF55 #11131a;
  scrollbar-gutter: stable;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}
.wd-modal-scroll::-webkit-scrollbar { width: 12px; }
.wd-modal-scroll::-webkit-scrollbar-track { background: #11131a; border-left: 2px solid #000; }
.wd-modal-scroll::-webkit-scrollbar-thumb { background: #55FF55; border: 2px solid #000; }
@media (max-width: 480px) {
  .wd-tab { font-size: 0.62rem; padding: 8px 10px; }
  .wd-mc-btn { font-size: 0.64rem; padding: 10px 12px; }
}
`;

export default function WebDevTeam() {
  const [selectedTrack, setSelectedTrack] = useState<DevTrack>('all');
  const [activeMember, setActiveMember] = useState<WebDevMember | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const modalScrollRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!activeMember) return;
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
      if (e.key === 'Escape') setActiveMember(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      lenis?.start?.();
    };
  }, [activeMember]);

  const visibleMembers =
    selectedTrack === 'all' ? WEBDEV_MEMBERS : WEBDEV_MEMBERS.filter((m) => m.track === selectedTrack);

  const handleCopyEmail = async (member: WebDevMember) => {
    try {
      await navigator.clipboard.writeText(member.email);
      toast.success(`${member.name} contact email (${member.email}) copied!`, 'EMAIL COPIED');
    } catch {
      toast.error('Clipboard permission blocked. Use the contact form instead.', 'COPY FAILED');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="wd-page relative flex min-h-screen flex-col overflow-x-clip text-white">
        <style>{TEAM_CSS}</style>
        <div className="wd-bg" style={{ backgroundImage: `url(${ASSETS.psBg})` }} />
        <div className="wd-shade" />

        <div className="wd-particles" aria-hidden="true">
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
          <header className="relative mb-10 text-center sm:mb-12">
            <h1 className="wd-title m-0 mx-auto max-w-4xl [text-wrap:balance]">
              WEBDEV TEAM
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-xl leading-snug text-[#d9ffe0] [text-shadow:2px_2px_0_#000] sm:text-2xl">
              The Robostreaks engineers and voxel designers who built the ROBOMANIA 2K27 portal, squad systems, and interactive worlds.
            </p>

            {/* Filter Toolbar */}
            <div
              className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
              role="toolbar"
              aria-label="Filter WebDev builders by role"
            >
              {(
                [
                  { id: 'all', label: 'All Builders' },
                  { id: 'fullstack', label: 'Full-Stack' },
                  { id: 'frontend', label: 'Frontend & Motion' },
                  { id: 'backend', label: 'Backend & Cloud' },
                  { id: 'design', label: 'UI & Pixel Craft' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  data-active={selectedTrack === tab.id}
                  onClick={() => setSelectedTrack(tab.id)}
                  className="wd-tab"
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </header>

          {/* Builder Roster Grid */}
          <section aria-label="WebDev Team Members" className="mb-14">
            <div
              className={`grid gap-6 lg:gap-8 ${
                visibleMembers.length === 1 ? 'mx-auto max-w-2xl grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
              }`}
            >
              {visibleMembers.map((member, idx) => {
                const imgBroken = Boolean(failedImages[member.id]);
                return (
                  <motion.article
                    key={member.id}
                    className="wd-card group relative flex min-w-0 flex-col justify-between p-5 sm:p-6"
                    style={{ '--accent': member.accent } as React.CSSProperties}
                    variants={CARD_VARIANTS}
                    initial="hidden"
                    animate="show"
                    transition={{ delay: 0.05 * idx }}
                  >
                    <div className="wd-card-bar" style={{ background: member.accent }} />

                    <div>
                      <button
                        type="button"
                        onClick={() => setActiveMember(member)}
                        aria-label={`Inspect ${member.name} build profile`}
                        className="wd-thumb-frame relative block w-full cursor-pointer overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55FF55]"
                      >
                        <div className="relative aspect-square w-full overflow-hidden bg-[#160e08]">
                          {!imgBroken ? (
                            <img
                              src={member.avatar}
                              alt={`${member.name} — ${member.role}`}
                              loading="eager"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={(e) =>
                                handleImgErrorRetry(e, 3, () =>
                                  setFailedImages((prev) => ({ ...prev, [member.id]: true }))
                                )
                              }
                              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                              <Code2 className="h-10 w-10" style={{ color: member.accent }} aria-hidden="true" />
                              <span className="font-['Press_Start_2P',monospace] text-sm text-white">
                                {member.name}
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

                      {/* Unboxed Metadata & Identity */}
                      <div className="mt-5">
                        <div className="flex flex-wrap items-center gap-2 font-['Press_Start_2P',monospace] text-[10px] uppercase tracking-wider">
                          <span style={{ color: member.accent }}>{member.slot}</span>
                          <span className="text-slate-500" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-slate-300">{member.branch}</span>
                        </div>

                        <h2 className="mt-2.5 font-['Press_Start_2P',monospace] text-lg leading-snug text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                          {member.name}
                        </h2>
                        <p className="mt-1 text-lg text-[#cbd5e1]">{member.role}</p>

                        {/* Unboxed Tech Stack Strip */}
                        <p className="mt-3 border-y border-white/15 py-2 text-base tracking-wide text-[#94a3b8]">
                          {member.stack.map((tech, i) => (
                            <React.Fragment key={tech}>
                              {i > 0 && (
                                <span className="mx-2 text-slate-600" aria-hidden="true">
                                  ·
                                </span>
                              )}
                              <span className="text-[#e2e8f0]">{tech}</span>
                            </React.Fragment>
                          ))}
                        </p>
                      </div>

                      <div className="wd-inner-panel mt-4 p-4">
                        <ul className="wd-checklist text-lg text-[#d4dde7]">
                          {member.highlights.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Action Row */}
                    <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveMember(member)}
                        className="ww-btn ww-btn-green wd-mc-btn flex-1"
                      >
                        <span>View Profile</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(member)}
                        aria-label={`Copy contact email for ${member.name}`}
                        className="ww-btn ww-btn-wood wd-mc-btn"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Email</span>
                      </button>
                      <a
                        href={member.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} GitHub profile`}
                        className="ww-btn ww-btn-iron ww-btn-compact wd-mc-btn px-3"
                      >
                        <Github className="h-4 w-4" />
                      </a>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>

          {/* Platform Engineering Highlights */}
          <section aria-label="Platform Engineering Overview" className="mb-10">
            <motion.article
              className="wd-card relative p-6 sm:p-8"
              variants={CARD_VARIANTS}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
            >
              <div className="wd-card-bar" style={{ background: '#55FFFF' }} />
              <div className="flex flex-col justify-between gap-3 border-b-2 border-black/50 pb-4 sm:flex-row sm:items-end">
                <div>
                  <span className="block font-['Press_Start_2P',monospace] text-[10px] tracking-wider text-[#55FFFF]">
                    Inside The Build
                  </span>
                  <h2 className="mt-2 font-['Press_Start_2P',monospace] text-lg text-white [text-shadow:2px_2px_0_#000] sm:text-2xl">
                    Crafted for ROBOMANIA 2K27
                  </h2>
                </div>
                <span className="font-['Press_Start_2P',monospace] text-[10px] text-[#55FF55]">
                  PMEC Robostreaks Guild
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {ARCHITECTURE_PILLARS.map((item) => (
                  <div key={item.number} className="wd-inner-panel flex flex-col justify-between p-4">
                    <div>
                      <span className="font-['Press_Start_2P',monospace] text-[10px] text-[#FFAA00]">
                        {item.number}
                      </span>
                      <h3 className="mt-2 font-['Press_Start_2P',monospace] text-xs leading-relaxed text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-lg leading-snug text-[#d4dde7]">{item.desc}</p>
                    </div>
                    <p className="mt-4 border-t border-white/10 pt-2.5 text-base text-[#9be7ff]">
                      {item.meta}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t-2 border-black/50 pt-5">
                <p className="text-xl text-[#d4dde7]">
                  Found feedback or want to collaborate with the Robostreaks WebDev squad?
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link to="/contact" className="ww-btn ww-btn-blue wd-mc-btn">
                    <Mail className="h-3.5 w-3.5" />
                    <span>Message Squad</span>
                  </Link>
                  <Link to="/events" className="ww-btn ww-btn-green wd-mc-btn">
                    <span>Explore Events</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.article>
          </section>
        </main>

        {/* Portaled Builder Profile Modal */}
        {typeof document !== 'undefined' &&
          createPortal(
            <div className="wd-modal-portal text-white">
              <AnimatePresence>
                {activeMember && (
                  <motion.div
                    data-lenis-prevent="true"
                    onWheel={(e) => e.stopPropagation()}
                    onTouchMove={(e) => e.stopPropagation()}
                    className="fixed inset-0 z-[220] flex items-center justify-center overflow-hidden bg-black/85 p-3 backdrop-blur-xs sm:p-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setActiveMember(null)}
                  >
                    <motion.div
                      role="dialog"
                      aria-modal="true"
                      aria-labelledby="dev-modal-title"
                      className="wd-card relative flex w-full max-w-4xl flex-col overflow-hidden"
                      style={{ maxHeight: '90dvh' }}
                      initial={{ opacity: 0, scale: 0.96, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: 12 }}
                      transition={{ duration: 0.2 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="wd-card-bar" style={{ background: activeMember.accent }} />

                      <div className="flex shrink-0 items-start justify-between gap-4 border-b-2 border-black/50 px-5 pt-6 pb-4 sm:px-7">
                        <div className="min-w-0">
                          <span
                            className="font-['Press_Start_2P',monospace] text-[10px] uppercase"
                            style={{ color: activeMember.accent }}
                          >
                            {activeMember.slot} · {activeMember.branch}
                          </span>
                          <h2
                            id="dev-modal-title"
                            className="mt-2 font-['Press_Start_2P',monospace] text-base leading-snug text-white [text-shadow:2px_2px_0_#000] sm:text-2xl"
                          >
                            {activeMember.name}
                          </h2>
                          <p className="mt-1 text-lg text-[#cbd5e1]">
                            {activeMember.role} · {activeMember.handle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveMember(null)}
                          aria-label="Close builder profile"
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
                        className="wd-modal-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 focus:outline-none sm:p-7"
                      >
                        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
                          <div className="md:col-span-5">
                            <div className="wd-thumb-frame mx-auto aspect-square w-full max-w-[280px] overflow-hidden md:max-w-none">
                              <img
                                src={activeMember.avatar}
                                alt={activeMember.name}
                                loading="eager"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={(e) => handleImgErrorRetry(e)}
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </div>

                          <div className="space-y-4 md:col-span-7">
                            <div className="wd-inner-panel p-4">
                              <span
                                className="block font-['Press_Start_2P',monospace] text-[9px] uppercase tracking-wider"
                                style={{ color: activeMember.accent }}
                              >
                                Builder Overview
                              </span>
                              <p className="mt-2 text-xl leading-relaxed text-[#f0f6fc]">
                                {activeMember.summary}
                              </p>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div className="wd-inner-panel p-3">
                                <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#FFAA00]">
                                  OWNED MODULES
                                </span>
                                <p className="mt-1.5 text-lg leading-snug text-[#dbe5ef]">
                                  {activeMember.ownedModules}
                                </p>
                              </div>
                              <div className="wd-inner-panel p-3">
                                <span className="block font-['Press_Start_2P',monospace] text-[9px] text-[#55FFFF]">
                                  PRIMARY STACK
                                </span>
                                <p className="mt-1.5 text-lg leading-snug text-[#dbe5ef]">
                                  {activeMember.stack.join(' · ')}
                                </p>
                              </div>
                            </div>

                            <div
                              className="wd-inner-panel p-4"
                              style={{ '--accent': activeMember.accent } as React.CSSProperties}
                            >
                              <span className="mb-2.5 block font-['Press_Start_2P',monospace] text-[9px] uppercase tracking-wider text-[#55FF55]">
                                Key Contributions
                              </span>
                              <ul className="wd-checklist text-lg text-[#e2eaf2]">
                                {activeMember.highlights.map((item) => (
                                  <li key={item}>{item}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="wd-inner-panel flex flex-wrap items-center justify-between gap-2 p-3">
                              <span className="font-['Press_Start_2P',monospace] text-[9px] text-[#C77DFF]">
                                FAVORITE BIOME
                              </span>
                              <span className="text-lg text-[#f0f6fc]">{activeMember.favoriteBiome}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t-2 border-black/60 bg-[#21150d] px-5 py-3.5 sm:px-7">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <a
                            href={activeMember.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ww-btn ww-btn-iron wd-mc-btn"
                          >
                            <Github className="h-3.5 w-3.5" />
                            <span>GitHub</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <a
                            href={activeMember.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ww-btn ww-btn-blue wd-mc-btn"
                          >
                            <Linkedin className="h-3.5 w-3.5" />
                            <span>LinkedIn</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveMember(null)}
                          className="ww-btn ww-btn-green wd-mc-btn"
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
