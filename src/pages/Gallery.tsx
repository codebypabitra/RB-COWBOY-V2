import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getLenisInstance } from '../components/LenisScroll';
import { ASSETS } from '../lib/assets';
import { handleImgErrorRetry } from '../lib/assetLoader';

type MomentCategory = 'all' | 'robo-sumo' | 'robo-race' | 'line-follower' | 'innovation' | 'campus';

interface GalleryMoment {
  id: string;
  category: Exclude<MomentCategory, 'all'>;
  alt: string;
  accent: string;
  image: string;
}

const GALLERY_MOMENTS: GalleryMoment[] = [
  {
    id: 'sumo-sparks-finals',
    category: 'robo-sumo',
    alt: 'ROBOMANIA Robo Sumo Arena Moment',
    accent: '#FFAA00',
    image: ASSETS.galleryRoboSumo,
  },
  {
    id: 'robo-race-timber-climb',
    category: 'robo-race',
    alt: 'ROBOMANIA Robo Race Track Moment',
    accent: '#55FF55',
    image: ASSETS.galleryRoboRace,
  },
  {
    id: 'line-follower-precision',
    category: 'line-follower',
    alt: 'ROBOMANIA Line Follower Circuit Moment',
    accent: '#55FFFF',
    image: ASSETS.galleryLineFollower,
  },
  {
    id: 'innovation-midnight-pit',
    category: 'innovation',
    alt: 'ROBOMANIA Innovation Pit Workshop Moment',
    accent: '#FFD166',
    image: ASSETS.galleryPitCrew,
  },
  {
    id: 'championship-confetti-stage',
    category: 'campus',
    alt: 'ROBOMANIA Championship Trophy Celebration',
    accent: '#F5B041',
    image: ASSETS.galleryTrophyCelebration,
  },
  {
    id: 'golden-hour-exhibition-hall',
    category: 'campus',
    alt: 'ROBOMANIA Exhibition Hall Showcase',
    accent: '#C77DFF',
    image: ASSETS.galleryCampusArena,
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
  --px: 'Press Start 2P', monospace;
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
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  min-height: 40px; padding: 8px 14px; white-space: nowrap;
  font-family: 'Press Start 2P', monospace; font-size: 9px; text-transform: uppercase; line-height: 1.35; cursor: pointer;
  border-radius: 0;
}
@media (max-width: 480px) {
  .gl-tab { font-size: 8.5px; padding: 8px 10px; }
  .gl-mc-btn { font-size: 8px; padding: 8px 10px; }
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
          {/* Page Header */}
          <header className="mb-10 text-center sm:mb-12">
            <h1 className="gl-title m-0 mx-auto max-w-4xl [text-wrap:balance]">
              ROBOMANIA GALLERY
            </h1>

            {/* Category Filter Toolbar */}
            <div
              className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
              role="toolbar"
              aria-label="Filter gallery photos by category"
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

          {/* Pure Image-Only Grid */}
          <section aria-label="ROBOMANIA Photo Gallery" className="mb-14">
            <div
              className={
                visibleMoments.length === 1
                  ? 'mx-auto grid max-w-3xl grid-cols-1 gap-6'
                  : visibleMoments.length === 2
                    ? 'mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2'
                    : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'
              }
            >
              {visibleMoments.map((moment, idx) => {
                const imgBroken = Boolean(failedImages[moment.id]);

                return (
                  <motion.article
                    key={moment.id}
                    layout
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.04 * idx, ease: EASE }}
                    className="gl-card group relative overflow-hidden p-2.5 sm:p-3"
                  >
                    <div className="gl-card-bar" style={{ background: moment.accent }} />

                    <button
                      type="button"
                      onClick={() => setSelectedId(moment.id)}
                      aria-label={`Open full image: ${moment.alt}`}
                      className="gl-photo-frame relative block w-full cursor-pointer overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD166]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#14100d]">
                        {!imgBroken ? (
                          <img
                            src={moment.image}
                            alt={moment.alt}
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
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2a1d14] to-[#120d0a] p-6">
                            <Camera className="h-9 w-9" style={{ color: moment.accent }} aria-hidden="true" />
                          </div>
                        )}
                      </div>
                    </button>
                  </motion.article>
                );
              })}
            </div>
          </section>
        </main>

        {/* Image-Only Fullscreen Lightbox Modal Portal */}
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
                      aria-label={activeMoment.alt}
                      className="gl-card relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden"
                      initial={{ opacity: 0, scale: 0.96, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: 12 }}
                      transition={{ duration: 0.18 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="gl-card-bar" style={{ background: activeMoment.accent }} />

                      <button
                        ref={closeBtnRef}
                        type="button"
                        onClick={() => setSelectedId(null)}
                        aria-label="Close photo lightbox"
                        className="ww-btn ww-btn-red ww-btn-compact absolute right-3 top-4 z-10 grid h-10 w-10 place-items-center p-0 sm:right-4"
                      >
                        <X className="h-5 w-5" aria-hidden="true" />
                      </button>

                      {/* Lightbox Image Stage */}
                      <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[#0d0a08] p-4 pt-14 sm:p-6 sm:pt-14">
                        {!failedImages[activeMoment.id] ? (
                          <img
                            key={activeMoment.id}
                            src={activeMoment.image}
                            alt={activeMoment.alt}
                            referrerPolicy="no-referrer"
                            onError={(e) =>
                              handleImgErrorRetry(e, 3, () =>
                                setFailedImages((prev) => ({ ...prev, [activeMoment.id]: true }))
                              )
                            }
                            className="max-h-[70dvh] w-auto max-w-full border-3 border-black object-contain shadow-[0_10px_28px_rgba(0,0,0,0.7)]"
                          />
                        ) : (
                          <div className="flex h-64 w-full max-w-xl items-center justify-center border-3 border-black bg-[#1c1510] p-6">
                            <Camera className="h-10 w-10" style={{ color: activeMoment.accent }} aria-hidden="true" />
                          </div>
                        )}
                      </div>

                      {/* Prev/Next Controls */}
                      {visibleMoments.length > 1 && (
                        <div className="flex shrink-0 items-center justify-between border-t-2 border-black/60 bg-[#1a1512] px-4 py-3 sm:px-6">
                          <button
                            type="button"
                            onClick={showPrev}
                            aria-label="Previous photo"
                            className="ww-btn ww-btn-wood gl-mc-btn"
                          >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            <span>Prev</span>
                          </button>
                          <button
                            type="button"
                            onClick={showNext}
                            aria-label="Next photo"
                            className="ww-btn ww-btn-green gl-mc-btn"
                          >
                            <span>Next</span>
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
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
