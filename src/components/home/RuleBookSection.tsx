import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { ASSETS } from '../../lib/assets';
import { handleImgErrorRetry } from '../../lib/assetLoader';

const loadBook = () => import('./MinecraftBook');
const LazyMinecraftBook = lazy(loadBook);

const LANTERNS: [string, number, string][] = [
  ['left-[7%] top-[22svh] max-[540px]:left-[5%] max-[540px]:top-[15vw]', -2, '150ms'],
  ['right-[7%] top-[22svh] max-[540px]:right-[5%] max-[540px]:top-[15vw]', -3.5, '280ms'],
];

const VINES: [string, string, boolean][] = [
  ['left-[1%] top-[18svh] max-[540px]:left-0 max-[540px]:top-[9vw]', '100ms', false],
  ['right-[1%] top-[18svh] max-[540px]:right-0 max-[540px]:top-[9vw]', '220ms', true],
];

export default function RuleBookSection() {
  const [stage, setStage] = useState<'closed' | 'fitting' | 'turning' | 'open'>('closed');
  const [loaded, setLoaded] = useState(false);
  const timers = useRef<number[]>([]);

  const isOpen = stage === 'open';
  const isExpanded = stage === 'fitting' || stage === 'turning' || isOpen;
  const isRevealed = stage === 'turning' || isOpen;

  const sectionRef = useRef<HTMLElement>(null);
  const seen = useInView(sectionRef, { once: true, amount: 0.18 });
  const nearView = useInView(sectionRef, { margin: '200px 0px' });

  useEffect(() => {
    if (!seen) return;
    const ric = window.requestIdleCallback || ((cb: () => void) => window.setTimeout(cb, 600));
    const cic = window.cancelIdleCallback || window.clearTimeout;
    const handle = ric(() => {
      loadBook();
    });
    return () => cic(handle);
  }, [seen]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  return (
    <section
      ref={sectionRef}
      className="relative isolate grid min-h-svh place-items-center overflow-visible bg-[#101914] px-4 py-8 max-[540px]:min-h-[88svh] max-[540px]:overflow-x-clip max-[540px]:px-3 max-[540px]:pb-8 max-[540px]:pt-[34vw]"
      aria-label="ROBOMANIA 2K27 field notes"
    >
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0 h-full w-full bg-[#101914] bg-center bg-no-repeat [background-size:100%_100%,100%_100%,cover]"
          style={{
            backgroundImage: `linear-gradient(180deg,rgba(3,12,11,.24),transparent 24% 76%,rgba(3,10,14,.44)),radial-gradient(ellipse at 50% 48%,transparent 34%,rgba(5,12,12,.44)),url("${ASSETS.mossyStoneWall}")`,
          }}
        />
      </div>
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-[1] aspect-square w-[min(78vw,880px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,189,103,.13),rgba(95,159,119,.09)_42%,transparent_70%)] blur-[24px] max-[540px]:blur-none" />
      <div
        className="pointer-events-none absolute inset-x-0 top-[-22svh] z-[1] h-[calc(100%_+_22svh)] max-[540px]:top-[-15vw] max-[540px]:h-[calc(100%_+_15vw)]"
        aria-hidden="true"
      >
        <img
          className="absolute inset-x-0 top-0 block h-auto w-full select-none"
          src={ASSETS.amethystRulebookTransition}
          alt=""
          loading="eager"
          decoding="async"
          onError={(e) => handleImgErrorRetry(e)}
          draggable={false}
        />
        {VINES.map(([posCls, dropDelay, flip], idx) => (
          <img
            key={`vine-${idx}`}
            className={`absolute w-[clamp(135px,15vw,250px)] translate-y-[-150px] opacity-0 will-change-transform [filter:drop-shadow(0_0_12px_rgba(255,185,60,.36))_drop-shadow(0_10px_12px_rgba(0,0,0,.68))] motion-reduce:translate-y-0 motion-reduce:animate-none motion-reduce:opacity-100 ${
              flip ? '-scale-x-100' : ''
            } ${posCls} max-[540px]:w-[clamp(90px,22vw,145px)]`}
            style={{
              animation: seen ? 'vines-drop-in 1s cubic-bezier(.18,.72,.24,1) both' : undefined,
              animationDelay: seen ? dropDelay : undefined,
            }}
            src={ASSETS.glowingVineCanopy}
            alt=""
            loading="eager"
            decoding="async"
            onError={(e) => handleImgErrorRetry(e)}
            draggable={false}
          />
        ))}
        {LANTERNS.map(([posCls, swayDelay, dropDelay], idx) => (
          <img
            key={idx}
            className={`absolute w-[clamp(180px,18vw,310px)] translate-y-[-220px] opacity-0 mix-blend-screen will-change-transform [filter:drop-shadow(0_0_16px_rgba(255,153,44,.42))_drop-shadow(0_20px_14px_rgba(0,0,0,.88))_drop-shadow(0_8px_8px_rgba(0,0,0,.68))] motion-reduce:translate-y-0 motion-reduce:animate-none motion-reduce:opacity-100 ${posCls} max-[540px]:w-[clamp(130px,25vw,190px)] max-[540px]:[filter:drop-shadow(0_0_8px_rgba(255,153,44,.4))]`}
            style={{
              animation: seen
                ? 'lantern-drop-in 1s cubic-bezier(.18,.72,.24,1) both, lantern-sway 5.5s ease-in-out infinite alternate'
                : undefined,
              animationDelay: seen ? `${dropDelay},${swayDelay}s` : undefined,
              animationPlayState: nearView ? 'running' : 'paused',
            }}
            src={ASSETS.hangingLantern}
            alt=""
            loading="eager"
            decoding="async"
            onError={(e) => handleImgErrorRetry(e)}
            draggable={false}
          />
        ))}
      </div>

      <motion.div
        className={`relative z-[2] will-change-transform transition-[width,aspect-ratio] duration-500 ease-in-out [filter:drop-shadow(0_42px_46px_rgba(0,0,0,.88))_drop-shadow(0_14px_16px_rgba(0,0,0,.72))] [perspective:1800px] [transform-style:preserve-3d] ${
          isExpanded
            ? 'w-[min(88vw,140svh,1380px)] [aspect-ratio:1472/904] max-[600px]:w-[min(84vw,60svh)] max-[600px]:[aspect-ratio:736/904]'
            : 'w-[min(88vw,72svh,900px)] [aspect-ratio:736/904] max-[540px]:w-[min(84vw,60svh)]'
        } max-[540px]:[filter:drop-shadow(0_14px_16px_rgba(0,0,0,.6))]`}
      >
        <motion.div
          className="absolute inset-0 z-[1] rounded-[3%]"
          animate={{ opacity: isRevealed ? 1 : 0, scale: isRevealed ? 1 : 0.985 }}
          transition={{ duration: 0.48, ease: 'easeInOut' }}
          style={{ pointerEvents: isOpen ? 'auto' : 'none' }}
          aria-hidden={!isRevealed}
        >
          {loaded && (
            <Suspense fallback={null}>
              <LazyMinecraftBook />
            </Suspense>
          )}
          <button
            className="ww-btn ww-btn-red ww-btn-compact absolute right-[2.5%] top-[2.5%] z-20 grid aspect-square w-[clamp(36px,6.2%,58px)] place-items-center p-[7px] max-[540px]:right-[2%] max-[540px]:top-[2%] max-[540px]:w-[8%] max-[540px]:p-[5px]"
            type="button"
            onClick={() => {
              clearTimers();
              setStage('closed');
            }}
            aria-label="Close the rule book"
            title="Close book"
          >
            <svg className="h-full w-full fill-[#fff1df]" viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
              <path d="M2 1h3v2h2v2h2V3h2V1h3v3h-2v2h-2v2h2v2h2v3h-3v-2h-2V9H7v2H5v2H2v-3h2V8h2V6H4V4H2z" />
            </svg>
          </button>
        </motion.div>

        <motion.div
          key="rule-book-cover"
          className={`absolute z-[3] grid place-items-center overflow-hidden rounded-[3%] ${
            isExpanded ? 'right-0 h-full w-auto aspect-[736/904]' : 'inset-0 w-full'
          }`}
          initial={false}
          animate={{ opacity: isOpen ? 0 : 1, rotateY: stage === 'turning' || isOpen ? -180 : 0 }}
          transition={{ duration: stage === 'fitting' ? 0.5 : 0.72, ease: [0.42, 0, 0.18, 1] }}
          style={{
            transformOrigin: 'left center',
            backfaceVisibility: 'hidden',
            pointerEvents: stage === 'closed' ? 'auto' : 'none',
          }}
          aria-hidden={stage !== 'closed'}
        >
          <img
            className="block h-full w-full select-none object-fill [image-rendering:pixelated] drop-shadow-[0_14px_18px_rgba(0,0,0,.42)] max-[540px]:drop-shadow-none"
            src={ASSETS.ruleBookCover}
            alt="Rule Book"
            loading="eager"
            decoding="async"
            onError={(e) => handleImgErrorRetry(e)}
            draggable={false}
          />
          <button
            className="ww-btn ww-btn-gold absolute bottom-[11%] left-1/2 inline-flex min-w-[32%] -translate-x-1/2 items-center justify-center gap-[.65em] px-[1.1em] py-[.42em] text-[clamp(18px,2.7vw,32px)] leading-none tracking-[.12em] [animation:open-button-glow_2.1s_ease-in-out_infinite_alternate] motion-reduce:[animation:none] max-[540px]:bottom-[8%] max-[540px]:min-w-[42%] max-[540px]:[animation:none]"
            type="button"
            onClick={() => {
              if (stage !== 'closed') return;
              setLoaded(true);
              clearTimers();
              if (window.matchMedia('(max-width: 600px)').matches) {
                setStage('turning');
                timers.current.push(window.setTimeout(() => setStage('open'), 720));
              } else {
                setStage('fitting');
                timers.current.push(
                  window.setTimeout(() => {
                    setStage('turning');
                    timers.current.push(window.setTimeout(() => setStage('open'), 720));
                  }, 500)
                );
              }
            }}
            disabled={stage !== 'closed'}
          >
            <span>OPEN</span>
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}
