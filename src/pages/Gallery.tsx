import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArrowRight, Camera, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getLenisInstance } from '../components/LenisScroll';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';

type MomentCategory = 'all' | 'robo-sumo' | 'robo-race' | 'line-follower' | 'innovation' | 'campus';

interface GalleryMoment {
  id: string;
  frame: string;
  category: Exclude<MomentCategory, 'all'>;
  categoryLabel: string;
  title: string;
  edition: string;
  location: string;
  aspect: 'wide' | 'standard';
  bentoSpan: string;
  accent: string;
  image: string;
  caption: string;
  cameraSpec: string;
}

const GALLERY_MOMENTS: GalleryMoment[] = [
  {
    id: 'sumo-sparks-finals',
    frame: '01',
    category: 'robo-sumo',
    categoryLabel: 'Robo Sumo',
    title: 'Steel Meets Sparks in the Dohyo Ring',
    edition: 'ROBOMANIA 2K26',
    location: 'PMEC Main Arena',
    aspect: 'wide',
    bentoSpan: 'md:col-span-7',
    accent: '#FFAA00',
    image: ASSETS.galleryRoboSumo,
    caption:
      'High-torque wedges lock chassis at center ring during the heavyweight quarterfinals while packed bleachers roar behind the arena barrier.',
    cameraSpec: '35mm · f/2.0 · 1/640s · ISO 1600',
  },
  {
    id: 'robo-race-timber-climb',
    frame: '02',
    category: 'robo-race',
    categoryLabel: 'Robo Race',
    title: 'Full-Throttle Timber Ramp Ascent',
    edition: 'ROBOMANIA 2K26',
    location: 'Obstacle Track Bay',
    aspect: 'standard',
    bentoSpan: 'md:col-span-5',
    accent: '#55FF55',
    image: ASSETS.galleryRoboRace,
    caption:
      'A custom 4WD crawler clears the gravel chicane and attacks the steep timber bridge under razor-sharp manual transmitter control.',
    cameraSpec: '28mm · f/2.8 · 1/800s · ISO 1000',
  },
  {
    id: 'line-follower-precision',
    frame: '03',
    category: 'line-follower',
    categoryLabel: 'Line Follower',
    title: 'Millisecond PID Run on the Hairpin Curve',
    edition: 'ROBOMANIA 2K26',
    location: 'Autonomous Circuit Hall',
    aspect: 'standard',
    bentoSpan: 'md:col-span-5',
    accent: '#55FFFF',
    image: ASSETS.galleryLineFollower,
    caption:
      'Infrared array LEDs trace the white track geometry at peak speed while student engineers log split times beside the arena mat.',
    cameraSpec: '50mm · f/1.8 · 1/500s · ISO 1250',
  },
  {
    id: 'innovation-midnight-pit',
    frame: '04',
    category: 'innovation',
    categoryLabel: 'Innovation Pit',
    title: 'Late-Night Soldering & Firmware Sprint',
    edition: 'ROBOMANIA 2K26',
    location: 'Robostreaks Workshop',
    aspect: 'wide',
    bentoSpan: 'md:col-span-7',
    accent: '#FFD166',
    image: ASSETS.galleryPitCrew,
    caption:
      'Squads fine-tune inverse kinematics, re-solder motor drivers, and test articulated robotic arms under warm desk lamps before inspection.',
    cameraSpec: '35mm · f/2.2 · 1/160s · ISO 2000',
  },
  {
    id: 'championship-confetti-stage',
    frame: '05',
    category: 'campus',
    categoryLabel: 'Campus & Stage',
    title: 'Championship Cup & Golden Confetti',
    edition: 'ROBOMANIA 2K26',
    location: 'PMEC Auditorium Stage',
    aspect: 'standard',
    bentoSpan: 'md:col-span-6',
    accent: '#F5B041',
    image: ASSETS.galleryTrophyCelebration,
    caption:
      'Finalists hoist the ROBOMANIA championship trophy alongside their battle-scarred tracked bot as confetti rains across the auditorium stage.',
    cameraSpec: '35mm · f/2.0 · 1/320s · ISO 1600',
  },
  {
    id: 'golden-hour-exhibition-hall',
    frame: '06',
    category: 'campus',
    categoryLabel: 'Campus & Stage',
    title: 'Golden Hour Across the Robotics Floor',
    edition: 'ROBOMANIA 2K26',
    location: 'Exhibition Pavilion',
    aspect: 'standard',
    bentoSpan: 'md:col-span-6',
    accent: '#C77DFF',
    image: ASSETS.galleryCampusArena,
    caption:
      'Sunlight floods the exhibition hall as dozens of college squads demonstrate autonomous rovers, drone cages, and custom hardware builds.',
    cameraSpec: '24mm · f/4.0 · 1/250s · ISO 640',
  },
];

const CATEGORY_TABS: { id: MomentCategory; label: string }[] = [
  { id: 'all', label: 'All Moments' },
  { id: 'robo-sumo', label: 'Robo Sumo' },
  { id: 'robo-race', label: 'Robo Race' },
  { id: 'line-follower', label: 'Line Follower' },
  { id: 'innovation', label: 'Innovation Pit' },
  { id: 'campus', label: 'Campus & Stage' },
];

const EMBER_COLORS = ['#FFD166', '#FF9F1C', '#FFCA3A', '#FFE8A3'];
const EMBERS = Array.from({ length: 20 }, (_, idx) => ({
  left: (idx * 37 + 11) % 100,
  size: 4 + (idx % 3) * 2,
  duration: 9 + (idx % 5) * 2.3,
  delay: -((idx * 1.4) % 11),
  sway: ((idx % 5) - 2) * 16,
  color: EMBER_COLORS[idx % EMBER_COLORS.length],
}));

const EASE = [0.22, 1, 0.36, 1] as const;

const GALLERY_CSS = `
.gl-page,
.gl-lightbox-portal {
  --px: 'Press Start 2P', 'Courier New', monospace;
  --body: 'VT323', 'Courier New', monospace;
  --stone: #2b1c12;
  --stone-hi: #6e4a2e;
  --stone-lo: #160d07;
  font-family: var(--body);
  font-size: 21px;
  line-height: 1.3;
}
.gl-page *, .gl-page *::before, .gl-page *::after,
.gl-lightbox-portal *, .gl-lightbox-portal *::before, .gl-lightbox-portal *::after {
  box-sizing: border-box;
}
.gl-bg {
  position: fixed; inset: 0; z-index: 0;
  background-color: #120c08;
  background-size: cover; background-position: center; background-repeat: no-repeat;
}
.gl-shade {
  position: fixed; inset: 0; z-index: 1; pointer-events: none;
  background: radial-gradient(ellipse at 50% 25%, rgba(28,16,8,.34) 0%, rgba(10,7,6,.86) 100%),
              linear-gradient(180deg, rgba(12,8,6,.56) 0%, rgba(10,7,6,.88) 100%);
}
.gl-embers { position: fixed; inset: 0; z-index: 2; pointer-events: none; overflow: hidden; }
.gl-embers span { position: absolute; bottom: -12px; opacity: 0; box-shadow: 0 0 8px currentColor; animation: gl-rise linear infinite; }
@keyframes gl-rise {
  0%   { transform: translate(0, 0); opacity: 0; }
  12%  { opacity: .75; }
  50%  { transform: translate(var(--sway), -55vh); }
  90%  { opacity: .45; }
  100% { transform: translate(calc(var(--sway) * -1), -112vh); opacity: 0; }
}
.gl-title {
  font-family: var(--px);
  color: #fff6e5;
  letter-spacing: 0.02em;
  text-shadow: 0 4px 0 #7b4e1e, 0 8px 0 #261408;
  font-size: clamp(1.3rem, 4.1vw, 2.85rem);
  line-height: 1.28;
}
.gl-card {
  background-color: var(--stone);
  background-image:
    linear-gradient(45deg, rgba(255,220,175,.025) 25%, transparent 25%, transparent 75%, rgba(255,220,175,.025) 75%),
    linear-gradient(45deg, rgba(0,0,0,.22) 25%, transparent 25%, transparent 75%, rgba(0,0,0,.22) 75%);
  background-size: 16px 16px;
  background-position: 0 0, 8px 8px;
  box-shadow: inset 4px 4px 0 var(--stone-hi), inset -4px -4px 0 var(--stone-lo), 0 0 0 3px #000, 8px 10px 0 2px rgba(0,0,0,.62);
}
.gl-card-bar { position: absolute; left: 4px; right: 4px; top: 4px; height: 5px; z-index: 2; }
.gl-photo-frame {
  border: 3px solid #000;
  background: #120f0d;
  box-shadow: inset 2px 2px 0 rgba(255,240,210,0.2), 0 6px 0 rgba(0,0,0,0.48);
}
.gl-tab {
  display: inline-flex; align-items: center; gap: 7px; padding: 9px 14px; min-height: 40px;
  font-family: 'Press Start 2P', monospace; font-size: 10px; text-transform: uppercase; line-height: 1.3; white-space: nowrap;
  color: #e6d3bd; text-shadow: 2px 2px 0 rgba(0,0,0,0.65);
  background: #3d291b;
  border: 3px solid #000; border-radius: 0;
  box-shadow: inset 3px 3px 0 #6e4e36, inset -3px -3px 0 #21140b;
  cursor: pointer; transition: background-color 120ms ease, color 120ms ease, box-shadow 120ms ease;
}
.gl-tab:hover { background: #523724; color: #fff8eb; }
.gl-tab[data-active='true'] {
  background: #c97a16;
  border-color: #000; color: #fffaf0; text-shadow: 2px 2px 0 #4a2604;
  box-shadow: inset 3px 3px 0 #f6bd58, inset -3px -3px 0 #7a4408, 0 0 0 3px #ffe07d;
}
.gl-mc-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 44px; padding: 10px 16px; white-space: nowrap;
  font-family: 'Press Start 2P', monospace; font-size: 10px; text-transform: uppercase; line-height: 1.35; cursor: pointer;
  border-radius: 0;
}
@media (max-width: 480px) {
  .gl-tab { font-size: 8.5px; padding: 8px 10px; }
  .gl-mc-btn { font-size: 9px; padding: 10px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .gl-embers span { animation: none; opacity: 0; }
}
`;

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState<MomentCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const visibleMoments = useMemo(
    () =>
      activeCategory === 'all'
        ? GALLERY_MOMENTS
        : GALLERY_MOMENTS.filter((item) => item.category === activeCategory),
    [activeCategory]
  );

  const activeIndex = useMemo(
    () => (selectedId ? visibleMoments.findIndex((m) => m.id === selectedId) : -1),
    [selectedId, visibleMoments]
  );
  const activeMoment = activeIndex >= 0 ? visibleMoments[activeIndex] : null;

  const showPrev = useCallback(() => {
    if (visibleMoments.length <= 1 || activeIndex < 0) return;
    const prevIdx = (activeIndex - 1 + visibleMoments.length) % visibleMoments.length;
    setSelectedId(visibleMoments[prevIdx].id);
  }, [activeIndex, visibleMoments]);

  const showNext = useCallback(() => {
    if (visibleMoments.length <= 1 || activeIndex < 0) return;
    const nextIdx = (activeIndex + 1) % visibleMoments.length;
    setSelectedId(visibleMoments[nextIdx].id);
  }, [activeIndex, visibleMoments]);

  useEffect(() => {
    if (!activeMoment) return;
    const lenis = getLenisInstance();
    lenis?.stop?.();
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      lenis?.start?.();
    };
  }, [activeMoment, showPrev, showNext]);

  const categoryCount = (cat: MomentCategory) =>
    cat === 'all'
      ? GALLERY_MOMENTS.length
      : GALLERY_MOMENTS.filter((m) => m.category === cat).length;

  const isFilteredGrid = activeCategory !== 'all';

  return (
    <MotionConfig reducedMotion="user">
      <div className="gl-page relative flex min-h-screen flex-col overflow-x-clip text-white">
        <style>{GALLERY_CSS}</style>
        <div className="gl-bg" style={{ backgroundImage: `url(${ASSETS.regBg})` }} />
        <div className="gl-shade" />

        <div className="gl-embers" aria-hidden="true">
          {EMBERS.map((p, idx) => (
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
          style={{ paddingTop: 'clamp(96px, 13vh, 138px)' }}
        >
          {/* Editorial Header */}
          <header className="mb-10 text-center sm:mb-12">
            <p className="font-['Press_Start_2P',monospace] text-[10px] tracking-[0.14em] text-[#FFD166] [text-shadow:2px_2px_0_#000]">
              ROBOSTREAKS ARCHIVE · PMEC BERHAMPUR
            </p>
            <h1 className="gl-title m-0 mx-auto mt-3 max-w-4xl [text-wrap:balance]">
              ROBOMANIA MOMENTS
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-xl leading-snug text-[#f3e6d3] [text-shadow:2px_2px_0_#000] sm:text-2xl">
              Arena collisions, midnight firmware fixes, and stage victories captured across the ROBOMANIA robotics floor.
            </p>

            {/* Interactive Category Filter Toolbar */}
            <div
              className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
              role="toolbar"
              aria-label="Filter gallery moments by event category"
            >
              {CATEGORY_TABS.map((tab) => {
                const count = categoryCount(tab.id);
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-active={activeCategory === tab.id}
                    onClick={() => {
                      setActiveCategory(tab.id);
                      setSelectedId(null);
                    }}
                    className="gl-tab"
                  >
                    <span>{tab.label}</span>
                    <span className="tabular-nums opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>
          </header>

          {/* Media-First Bento Gallery Grid */}
          <section aria-label="ROBOMANIA Moments Photo Gallery" className="mb-14">
            <div
              className={
                isFilteredGrid
                  ? visibleMoments.length === 1
                    ? 'mx-auto grid max-w-3xl grid-cols-1 gap-6 lg:gap-8'
                    : 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8'
                  : 'grid grid-cols-1 gap-6 md:grid-cols-12 lg:gap-7'
              }
            >
              {visibleMoments.map((moment, idx) => {
                const imgBroken = Boolean(failedImages[moment.id]);
                const spanClass = isFilteredGrid ? '' : moment.bentoSpan;
                const ratioClass =
                  !isFilteredGrid && moment.aspect === 'wide'
                    ? 'aspect-[16/10] sm:aspect-[16/9]'
                    : 'aspect-[4/3]';

                return (
                  <motion.article
                    key={moment.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, delay: 0.04 * idx, ease: EASE }}
                    className={`gl-card group relative flex min-w-0 flex-col justify-between p-4 sm:p-5 ${spanClass}`}
                  >
                    <div className="gl-card-bar" style={{ background: moment.accent }} />

                    <button
                      type="button"
                      onClick={() => setSelectedId(moment.id)}
                      aria-label={`Open full view of ${moment.title}`}
                      className="gl-photo-frame relative block w-full cursor-pointer overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD166]"
                    >
                      <div className={`relative w-full overflow-hidden bg-[#14100d] ${ratioClass}`}>
                        {!imgBroken ? (
                          <img
                            src={moment.image}
                            alt={`${moment.title} — ${moment.categoryLabel} at ${moment.location}`}
                            loading={idx < 3 ? 'eager' : 'lazy'}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={(e) =>
                              handleImgErrorRetry(e, 3, () =>
                                setFailedImages((prev) => ({ ...prev, [moment.id]: true }))
                              )
                            }
                            className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#2a1d14] to-[#120d0a] p-6 text-center">
                            <Camera className="h-9 w-9" style={{ color: moment.accent }} aria-hidden="true" />
                            <span className="font-['Press_Start_2P',monospace] text-xs leading-relaxed text-[#fff5e4]">
                              {moment.title}
                            </span>
                          </div>
                        )}

                        {/* Scrim for high-contrast expand affordance */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
                        />
                        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 border-2 border-black bg-[#1b1511]/90 px-2.5 py-1.5 font-['Press_Start_2P',monospace] text-[9px] text-[#fff6e5] shadow-[2px_2px_0_#000] transition-colors group-hover:border-[#FFD166] group-hover:text-[#FFD166]">
                          <Expand className="h-3 w-3" aria-hidden="true" />
                          <span>View</span>
                        </span>
                      </div>
                    </button>

                    {/* Clean Unboxed Editorial Metadata & Caption */}
                    <div className="mt-4 flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 font-['Press_Start_2P',monospace] text-[9px] leading-relaxed tracking-wide">
                          <span className="tabular-nums" style={{ color: moment.accent }}>
                            {moment.frame}
                          </span>
                          <span className="text-[#8a7564]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[#f5dec0]">{moment.categoryLabel}</span>
                          <span className="text-[#8a7564]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[#bca895]">{moment.location}</span>
                        </div>

                        <h2 className="mt-2 font-['Press_Start_2P',monospace] text-sm leading-relaxed text-white [text-shadow:2px_2px_0_#000] sm:text-base">
                          {moment.title}
                        </h2>
                        <p className="mt-2 text-lg leading-snug text-[#ded0c1] sm:text-xl">
                          {moment.caption}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3 text-base text-[#b7a38f]">
                        <span className="tabular-nums">{moment.edition}</span>
                        <span className="truncate font-mono text-xs text-[#9c8876]">{moment.cameraSpec}</span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>

          {/* Next Edition Invitation Banner */}
          <section aria-label="Join ROBOMANIA 2K27" className="mb-8">
            <div className="gl-card relative flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="gl-card-bar" style={{ background: '#55FF55' }} />
              <div className="max-w-2xl">
                <p className="font-['Press_Start_2P',monospace] text-[10px] tracking-wider text-[#55FF55]">
                  BE IN THE NEXT FRAME
                </p>
                <h2 className="mt-2 font-['Press_Start_2P',monospace] text-base leading-relaxed text-white [text-shadow:2px_2px_0_#000] sm:text-xl">
                  Bring Your Bot to ROBOMANIA 2K27
                </h2>
                <p className="mt-2 text-xl leading-snug text-[#e2d4c4]">
                  Register your squad for Robo Race, Line Follower, Robo Sumo, or The Innovation Challenge at PMEC Berhampur.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link to="/register" className="ww-btn ww-btn-green gl-mc-btn">
                  <span>Register Squad</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link to="/events" className="ww-btn ww-btn-gold gl-mc-btn">
                  <span>Explore Events</span>
                </Link>
              </div>
            </div>
          </section>
        </main>

        {/* Fullscreen Lightbox Modal Portal */}
        {typeof document !== 'undefined' &&
          createPortal(
            <div className="gl-lightbox-portal text-white">
              <AnimatePresence>
                {activeMoment && (
                  <motion.div
                    data-lenis-prevent="true"
                    onWheel={(e) => e.stopPropagation()}
                    onTouchMove={(e) => e.stopPropagation()}
                    className="fixed inset-0 z-[220] flex items-center justify-center overflow-hidden bg-black/90 p-3 backdrop-blur-xs sm:p-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setSelectedId(null)}
                  >
                    <motion.div
                      role="dialog"
                      aria-modal="true"
                      aria-labelledby="lightbox-moment-title"
                      className="gl-card relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden"
                      initial={{ opacity: 0, scale: 0.96, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: 12 }}
                      transition={{ duration: 0.18 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="gl-card-bar" style={{ background: activeMoment.accent }} />

                      {/* Lightbox Top Bar */}
                      <div className="flex shrink-0 items-center justify-between gap-4 border-b-2 border-black/60 px-4 pb-3.5 pt-5 sm:px-6">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 font-['Press_Start_2P',monospace] text-[9px]">
                            <span className="tabular-nums" style={{ color: activeMoment.accent }}>
                              {String(activeIndex + 1).padStart(2, '0')} /{' '}
                              {String(visibleMoments.length).padStart(2, '0')}
                            </span>
                            <span className="text-[#8a7564]" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-[#f5dec0]">{activeMoment.categoryLabel}</span>
                            <span className="text-[#8a7564]" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-[#bca895]">{activeMoment.location}</span>
                          </div>
                          <h2
                            id="lightbox-moment-title"
                            className="mt-1.5 truncate font-['Press_Start_2P',monospace] text-xs text-white [text-shadow:2px_2px_0_#000] sm:text-base"
                          >
                            {activeMoment.title}
                          </h2>
                        </div>
                        <button
                          ref={closeBtnRef}
                          type="button"
                          onClick={() => setSelectedId(null)}
                          aria-label="Close photo lightbox"
                          className="ww-btn ww-btn-red ww-btn-compact grid h-10 w-10 shrink-0 place-items-center p-0"
                        >
                          <X className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Lightbox Image Stage */}
                      <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[#0d0a08] p-3 sm:p-5">
                        {!failedImages[activeMoment.id] ? (
                          <img
                            key={activeMoment.id}
                            src={activeMoment.image}
                            alt={`${activeMoment.title} — ${activeMoment.location}`}
                            referrerPolicy="no-referrer"
                            onError={(e) =>
                              handleImgErrorRetry(e, 3, () =>
                                setFailedImages((prev) => ({ ...prev, [activeMoment.id]: true }))
                              )
                            }
                            className="max-h-[58dvh] w-auto max-w-full border-3 border-black object-contain shadow-[0_10px_28px_rgba(0,0,0,0.7)]"
                          />
                        ) : (
                          <div className="flex h-64 w-full max-w-xl flex-col items-center justify-center gap-3 border-3 border-black bg-[#1c1510] p-6 text-center">
                            <Camera className="h-10 w-10" style={{ color: activeMoment.accent }} aria-hidden="true" />
                            <p className="font-['Press_Start_2P',monospace] text-xs text-white">
                              {activeMoment.title}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Lightbox Caption & Prev/Next Controls */}
                      <div className="flex shrink-0 flex-col justify-between gap-4 border-t-2 border-black/60 bg-[#1a1512] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                        <div className="min-w-0 max-w-2xl">
                          <p className="text-lg leading-snug text-[#f2e7d8] sm:text-xl">{activeMoment.caption}</p>
                          <p className="mt-1 font-mono text-xs text-[#a99684]">
                            {activeMoment.edition} · {activeMoment.cameraSpec}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          <button
                            type="button"
                            onClick={showPrev}
                            disabled={visibleMoments.length <= 1}
                            aria-label="Previous photo"
                            className="ww-btn ww-btn-wood gl-mc-btn disabled:opacity-45"
                          >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            <span>Prev</span>
                          </button>
                          <button
                            type="button"
                            onClick={showNext}
                            disabled={visibleMoments.length <= 1}
                            aria-label="Next photo"
                            className="ww-btn ww-btn-green gl-mc-btn disabled:opacity-45"
                          >
                            <span>Next</span>
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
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
