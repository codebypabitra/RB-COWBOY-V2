import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ASSETS, WORLD_ASSET_MAP } from '../../lib/assets';
import { handleImgErrorRetry } from '../../lib/assetLoader';

const resolveWorldAsset = (name: string): string => {
  if (name.startsWith('http') || name.startsWith('/')) return name;
  const key = name.includes('.') ? name : `amethyst-design-${name}.webp`;
  const url = WORLD_ASSET_MAP[key];
  if (!url) throw new Error(`Info asset not found: ${key}`);
  return url;
};

interface EndermanProps {
  sectionName: string;
  initialLeft: number;
  className?: string;
}

function EndermanTeleport({ className = '', sectionName, initialLeft = 20 }: EndermanProps) {
  const [pos, setPos] = useState(initialLeft);
  const [burst, setBurst] = useState<{ id: number; left: number } | null>(null);
  const [promptHidden, setPromptHidden] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const burstTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const audioRef = useRef<HTMLAudioElement>(null);

  const teleport = () => {
    setPromptHidden(true);
    let next = Math.round(12 + Math.random() * 76);
    if (Math.abs(next - pos) < 18) {
      next = ((next + 38 - 12) % 76) + 12;
    }
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
    setBurst({ id: Date.now(), left: pos });
    clearTimeout(burstTimer.current);
    burstTimer.current = setTimeout(() => setBurst(null), 1100);
    setPos(next);
  };

  const onEnter = () => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(teleport, 450);
  };

  const onLeave = () => clearTimeout(hoverTimer.current);

  useEffect(() => {
    return () => {
      clearTimeout(hoverTimer.current);
      clearTimeout(burstTimer.current);
    };
  }, []);

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-[45] overflow-visible ${className}`}
      aria-label={`${sectionName} Enderman teleport effect`}
    >
      <button
        type="button"
        className="group pointer-events-auto absolute top-[88%] z-[2] block w-[clamp(78px,11vw,150px)] -translate-x-1/2 cursor-pointer border-0 bg-transparent p-0 outline-none transition-[left,filter,transform] duration-250 ease-in-out hover:scale-110 focus-visible:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-300 max-[600px]:top-[84%] max-[600px]:w-[25vw]"
        style={{ left: `${pos}%` }}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        onFocus={onEnter}
        onBlur={onLeave}
        onClick={() => {
          onLeave();
          teleport();
        }}
        aria-label={`Teleport Enderman in ${sectionName}`}
        title="Hover for a moment to teleport"
      >
        <span
          className={`pointer-events-none absolute left-1/2 top-[-1.7rem] z-[3] -translate-x-1/2 whitespace-nowrap border-2 border-[#281229] bg-[#170c20]/90 px-2 py-1 font-['Press_Start_2P',monospace] text-[7px] leading-none text-fuchsia-200 shadow-[0_2px_0_#08040c] [text-shadow:1px_1px_0_#351044] transition-all duration-500 ease-out group-hover:text-white ${
            promptHidden
              ? 'scale-75 opacity-0 blur-sm'
              : 'animate-[enderman-prompt_1.8s_ease-in-out_infinite] opacity-100'
          } max-[600px]:top-[-1.25rem] max-[600px]:px-1.5 max-[600px]:py-[3px] max-[600px]:text-[5px]`}
          aria-hidden="true"
        >
          CLICK TO TELEPORT
        </span>
        <img
          className="block h-auto w-full animate-[enderman-idle_2.4s_ease-in-out_infinite] select-none drop-shadow-[0_5px_8px_rgba(0,0,0,.65)]"
          src={ASSETS.endermanTeleportWebm}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          onError={(e) => handleImgErrorRetry(e)}
          draggable={false}
        />
      </button>
      {burst && (
        <img
          key={burst.id}
          className="pointer-events-none absolute top-[86%] z-[1] w-[clamp(110px,15vw,210px)] -translate-x-1/2 animate-[portal-burst_1.1s_ease-out_forwards] select-none max-[600px]:top-[82%] max-[600px]:w-[36vw]"
          style={{ left: `${burst.left}%` }}
          src={ASSETS.portalParticlesGif}
          alt=""
          aria-hidden="true"
          onError={(e) => handleImgErrorRetry(e)}
          draggable={false}
        />
      )}
      <audio ref={audioRef} src={ASSETS.endermanTeleportMp3} preload="none" />
      <style>{`
        @keyframes enderman-idle{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        @keyframes enderman-prompt{0%,100%{opacity:.72;filter:brightness(.92)}50%{opacity:1;filter:brightness(1.25)}}
        @keyframes portal-burst{0%{opacity:0;transform:translateX(-50%) scale(.55)}15%{opacity:1}75%{opacity:.9}100%{opacity:0;transform:translateX(-50%) scale(1.05)}}
      `}</style>
    </div>
  );
}

interface WorldLayerProps {
  section: string;
  image?: string;
  mobileImage?: string;
  x?: number;
  width?: number;
  top?: string;
  bottom?: string;
  height?: string;
  speed?: number;
  z?: number;
  filter?: string;
  opacity?: number;
  className?: string;
  imgClassName?: string;
  duration?: string;
  delay?: string;
  flip?: boolean;
  children?: React.ReactNode;
}

function WorldLayer({
  section,
  image,
  mobileImage,
  x = 0,
  width = 100,
  top,
  bottom,
  height,
  speed = 0,
  z = 5,
  filter,
  opacity,
  className = '',
  imgClassName = '',
  duration,
  delay,
  flip,
  children,
}: WorldLayerProps) {
  const src = image ? resolveWorldAsset(image) : undefined;

  return (
    <div
      className={`world-layer pointer-events-none absolute will-change-transform ${
        className.includes('world-drift') ? 'animate-[world-drift_38s_ease-in-out_infinite_alternate] motion-reduce:animate-none' : ''
      } ${className}`.trim()}
      data-section={section}
      data-speed={speed}
      data-depth={z}
      style={{
        left: `${x}vw`,
        width: `${width}vw`,
        ...(top !== undefined ? { top } : {}),
        ...(bottom !== undefined ? { bottom } : {}),
        ...(height ? { height } : {}),
        zIndex: z,
      }}
      aria-hidden={children ? undefined : 'true'}
    >
      {image && (
        <picture className="block h-full w-full">
          {mobileImage && <source media="(max-width: 768px)" srcSet={resolveWorldAsset(mobileImage)} type="image/webp" />}
          <img
            className={`block h-auto w-full select-none ${height ? 'h-full object-cover' : ''} ${
              className.includes('world-bob') ? 'will-change-[translate] animate-[world-bob_9s_ease-in-out_infinite_alternate] motion-reduce:animate-none' : ''
            } ${imgClassName}`.trim()}
            src={src}
            alt=""
            draggable={false}
            decoding="async"
            loading="eager"
            onError={(e) => handleImgErrorRetry(e)}
            style={{
              ...(filter ? { filter } : {}),
              ...(opacity !== undefined ? { opacity } : {}),
              ...(duration ? { animationDuration: duration } : {}),
              ...(delay ? { animationDelay: delay } : {}),
              ...(flip ? { transform: 'scaleX(-1)' } : {}),
            }}
          />
        </picture>
      )}
      {children}
    </div>
  );
}

export default function WorldBiomes() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const docEl = document.documentElement;
    const body = document.body;
    const prevDocOverflow = docEl.style.overflowX;
    const prevBodyOverflow = body.style.overflowX;
    if (window.matchMedia('(max-width: 600px)').matches) {
      docEl.style.overflowX = 'clip';
      body.style.overflowX = 'clip';
    }

    const parent = stage.parentElement;
    const sections = [...stage.querySelectorAll<HTMLElement>('.world-section')];
    const layers = [...stage.querySelectorAll<HTMLElement>('.world-layer')].map((el) => ({
      element: el,
      si: Number((el.dataset.section || 's1').slice(1)) - 1,
      speed: Number(el.dataset.speed || 0),
    }));
    const metrics = sections.map(() => ({ mid: 0, end: 0 }));

    let curY = window.scrollY;
    let targetY = window.scrollY;
    let vh = window.innerHeight;
    let rafId = 0;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    let alive = true;

    const schedule = () => {
      if (!rafId && alive) rafId = requestAnimationFrame(tick);
    };

    const measure = () => {
      vh = window.innerHeight;
      if (!parent) return;
      const top = parent.getBoundingClientRect().top + window.scrollY;
      sections.forEach((sec, idx) => {
        metrics[idx] = {
          mid: top + sec.offsetTop + sec.offsetHeight / 2,
          end: top + sec.offsetTop + sec.offsetHeight,
        };
      });
      schedule();
    };

    const onScroll = () => {
      targetY = window.scrollY;
      schedule();
    };

    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measure, 200);
    };

    function tick() {
      rafId = 0;
      if (!alive) return;
      const diff = targetY - curY;
      curY = Math.abs(diff) < 0.2 ? targetY : curY + diff * 0.16;
      const halfVh = vh / 2;
      for (let i = 0; i < layers.length; i++) {
        const l = layers[i];
        const m = metrics[l.si];
        if (!m) continue;
        const delta = m.mid - curY - halfVh;
        l.element.style.transform = `translate3d(0,${delta * l.speed * 1.35}px,0)`;
      }
      if (curY !== targetY) schedule();
    }

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const ro = window.ResizeObserver ? new ResizeObserver(() => measure()) : null;
    ro?.observe(stage);

    return () => {
      alive = false;
      docEl.style.overflowX = prevDocOverflow;
      body.style.overflowX = prevBodyOverflow;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      clearTimeout(resizeTimer);
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, []);

  return (
    <section className="relative min-h-screen w-full bg-transparent" style={{ marginTop: '-100vh' }}>
      <div
        id="info"
        className="relative isolate [overflow-x:clip] bg-[#050a1c] text-2xl text-[#f3f3f3] [font-family:'VT323','Courier_New',monospace]"
      >
      <div
        className="pointer-events-none h-[427vh] w-full max-[768px]:!h-[415svh] max-[600px]:!h-[264svh]"
        style={{ height: 'calc(112vh + 175vh + 140vh)' }}
        aria-hidden="true"
      />
      <div className="absolute left-0 top-0 z-[1] w-full" ref={stageRef}>
        {/* Sky & Floating Island Section */}
        <section
          className="world-section relative h-[112vh] w-full overflow-visible max-[768px]:!h-[100svh]"
          style={{ background: '#140a06' }}
        >
          <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
            <WorldLayer
              section="s1"
              image="sky"
              top="-12%"
              height="124%"
              speed={-0.08}
              z={1}
              imgClassName="object-cover object-center"
            />
          </div>
          <WorldLayer
            section="s1"
            x={7}
            width={86}
            top="3%"
            speed={0}
            z={12}
            className="max-[768px]:!left-[4vw] max-[768px]:!top-[3%] max-[768px]:!w-[92vw]"
          >
            <h2
              id="morning-heading"
              className="pt-10 text-center text-4xl font-bold leading-[1.45] text-[#fff5d8] [font-family:'Press_Start_2P',monospace] [text-shadow:3px_4px_0_#160b25,0_0_22px_#140a30] sm:pt-0 max-[768px]:text-[clamp(18px,4.8vw,23px)]"
            >
              Where Robotics, Engineering, and Innovation Collide!
            </h2>
          </WorldLayer>

          <WorldLayer
            section="s1"
            image="morning-parchment-banner.webp"
            x={30.5}
            width={39}
            top="17%"
            speed={0}
            z={14}
            className="mt-20 scale-120 sm:mt-0 md:scale-100 max-[768px]:!left-[8vw] max-[768px]:!top-[25%] max-[768px]:!w-[84vw]"
          >
            <div
              id="morning-description"
              className="absolute bottom-[8%] left-[10%] right-[10%] top-[7%] flex items-center justify-center overflow-hidden px-1 text-center font-['Press_Start_2P',monospace] text-[9px] font-bold leading-tight text-[#3b2615] [text-shadow:0_1px_0_rgba(255,255,220,.55)] md:left-[14%] md:right-[14%] md:text-[13.5px] md:leading-snug xl:text-[16px]"
            >
              <p>
                <strong>Robostreaks</strong> presents <strong>ROBOMANIA 2K27</strong> — our annual technical fest at{' '}
                <strong>PMEC, Berhampur, Odisha</strong>. Compete in Robo Race, Line Follower, Robo Sumo, and The
                Innovation Challenge!
              </p>
            </div>
          </WorldLayer>

          <WorldLayer
            section="s1"
            image="morning-bee.gif"
            x={13}
            width={5}
            top="48%"
            speed={0.08}
            z={9}
            className="bee-orbit-left max-[768px]:!left-[1vw] max-[768px]:!top-[22%] max-[768px]:!w-[11vw]"
          />
          <WorldLayer
            section="s1"
            image="morning-bee.gif"
            x={82}
            width={5}
            top="58%"
            speed={-0.06}
            z={9}
            className="bee-orbit-right max-[768px]:!left-[87vw] max-[768px]:!top-[51%] max-[768px]:!w-[11vw]"
            flip
          />
          <WorldLayer
            section="s1"
            image="floating-voxel-island-cross-section.webp"
            bottom="-11vw"
            speed={-0.04}
            z={9}
            className="drop-shadow-[0_12px_18px_rgba(0,0,0,0.65)] max-[768px]:!hidden"
            imgClassName="[clip-path:inset(38%_0_0_0)]"
          />
          <WorldLayer
            section="s1"
            image="forest-island-current.webp"
            mobileImage="forest-island-current-mobile.webp"
            bottom="7.1655vw"
            speed={-0.04}
            z={10}
            className="max-[768px]:!bottom-0 max-[768px]:!left-[-35vw] max-[768px]:!w-[170vw]"
          />
          <WorldLayer
            section="s1"
            image="floating-voxel-island-cross-section-mobile.webp"
            bottom="-8vw"
            speed={-0.04}
            z={9}
            className="hidden max-[768px]:!bottom-[calc(-24.5vw+1vh)] max-[768px]:!left-[-35vw] max-[768px]:!z-[11] max-[768px]:!block max-[768px]:!w-[170vw]"
          />
        </section>

        {/* Cave Section */}
        <section
          className="world-section relative h-[175vh] w-full overflow-visible max-[600px]:!h-[80svh] max-[600px]:!overflow-hidden"
          style={{ background: '#0c0d12' }}
        >
          <WorldLayer
            section="s2"
            image="cavebg"
            top="0%"
            height="120%"
            speed={-0.08}
            z={1}
            filter="brightness(.62)"
            className="max-[600px]:!top-0 max-[600px]:!h-[116%]"
            imgClassName="max-[600px]:object-cover max-[600px]:object-center"
          />
          <WorldLayer
            section="s2"
            image="walls"
            top="3vh"
            speed={0.1}
            z={8}
            className="max-[600px]:!top-0 max-[600px]:!h-full max-[600px]:[-webkit-mask-image:linear-gradient(to_bottom,#000_30%,transparent_60%)] max-[600px]:[mask-image:linear-gradient(to_bottom,#000_30%,transparent_60%)]"
            imgClassName="md:-mt-60 max-[600px]:!h-full max-[600px]:object-cover max-[600px]:object-top"
          >
            <div className="cave-torch-glow pointer-events-none absolute inset-0 animate-[cave-torch-flicker_2.6s_ease-in-out_infinite_alternate] mix-blend-screen" />
          </WorldLayer>
          <WorldLayer
            section="s2"
            x={10}
            width={80}
            top="14%"
            speed={0}
            z={12}
            className="max-[600px]:!left-[5vw] max-[600px]:!top-[8%] max-[600px]:!w-[90vw]"
          >
            <h2
              id="participate-heading"
              className="mt-20 text-center text-[clamp(30px,3.9vw,58px)] font-bold leading-[1.45] text-[#fff1d4] [font-family:'Press_Start_2P',monospace] [text-shadow:3px_4px_0_#090b12,0_0_20px_#ff9a36] md:mt-0 max-[600px]:text-[clamp(19px,4.7vw,23px)]"
            >
              Why Participate?
            </h2>
          </WorldLayer>
          <WorldLayer
            section="s2"
            image="cave-scroll-banner.webp"
            x={17}
            width={66}
            top="27%"
            speed={0}
            z={10}
            className="mt-10 md:-mt-13 max-[600px]:!left-[2vw] max-[600px]:!top-[20%] max-[600px]:!w-[96vw]"
          >
            <div
              id="participate-description"
              className="mt-2 absolute bottom-[8%] left-[18%] right-[18%] top-[10%] flex items-center justify-center overflow-hidden px-1 text-center text-[clamp(15px,1.3vw,21px)] font-bold leading-[1.8] text-[#f3f0ea] [font-family:'Press_Start_2P',monospace] [text-shadow:1px_2px_2px_#111] md:mt-0 max-[600px]:bottom-[12%] max-[600px]:left-[16%] max-[600px]:right-[16%] max-[600px]:top-[12%] max-[600px]:text-[clamp(7px,2.1vw,10px)]"
            >
              <p>
                ROBOMANIA 2K27 is where engineering meets adrenaline. Build combat bots, autonomous rovers, and bold
                hackathon prototypes alongside brilliant innovators.{' '}
                <strong className="text-[#ffd16a]">Wire up. Code bold. Rule the arena!</strong>
              </p>
            </div>
          </WorldLayer>
        </section>

        {/* Amethyst Geode Section */}
        <section
          className="world-section relative h-[140vh] w-full overflow-visible [--float-scale:.9] max-[600px]:!h-[84svh] max-[600px]:[--float-scale:.44]"
          style={{ background: '#10091f' }}
        >
          <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
            <WorldLayer
              section="s3"
              image="geo"
              top="-10%"
              height="120%"
              speed={-0.07}
              z={1}
              filter="brightness(.95)"
              imgClassName="object-cover object-center"
            />
          </div>
          <WorldLayer
            section="s3"
            image="gceil"
            x={0}
            width={100}
            top="0px"
            speed={0}
            z={11}
            filter="drop-shadow(0 12px 18px rgba(0,0,0,0.68))"
            className="m-0 p-0"
            imgClassName="block w-full m-0 p-0 -mt-[2%] scale-x-[1.03]"
          />
          <WorldLayer
            section="s3"
            x={5}
            width={90}
            top="14%"
            speed={0}
            z={32}
            className="max-[600px]:!left-[5vw] max-[600px]:!top-[16%] max-[600px]:!w-[90vw]"
          >
            <h2
              id="faq-heading"
              className="text-center text-[clamp(30px,3.9vw,58px)] font-bold leading-[1.45] text-[#fff1ff] [font-family:'Press_Start_2P',monospace] [text-shadow:3px_4px_0_#15092b,0_0_22px_#b45cff] max-[600px]:text-[clamp(13px,3.8vw,17px)] max-[600px]:leading-[1.35]"
            >
              Have Any Questions?
            </h2>
          </WorldLayer>
          <WorldLayer
            section="s3"
            image="amethyst-crystal-banner.webp"
            x={20}
            width={60}
            top="24%"
            speed={0}
            z={10}
            className="max-[600px]:!left-[4vw] max-[600px]:!top-[25%] max-[600px]:!w-[92vw]"
          >
            <div
              id="faq-description"
              className="mt-6 pl-2 absolute bottom-[8%] left-[18%] right-[18%] top-[10%] flex items-center justify-center overflow-hidden px-1 text-center text-[clamp(24px,1.3vw,21px)] font-bold leading-[1.8] text-[#f5edff] [font-family:'Press_Start_2P',monospace] [text-shadow:1px_2px_3px_#170923] max-[600px]:mt-0 max-[600px]:pl-0 max-[600px]:bottom-[15%] max-[600px]:left-[17%] max-[600px]:right-[17%] max-[600px]:top-[15%] max-[600px]:text-[clamp(6.5px,2.05vw,9.5px)] max-[600px]:leading-[1.55]"
            >
              <p>
                Wondering how ROBOMANIA 2K27 works? Explore our FAQs for quick answers about registration, robotics
                tracks, and submissions. Still have questions? Reach out to us!
              </p>
            </div>
          </WorldLayer>

          <Link
            to="/faq"
            className="ww-btn ww-btn-gold pointer-events-auto absolute left-1/2 top-[78%] z-[35] -translate-x-1/2 whitespace-nowrap px-12 py-5 text-[22px] tracking-[0.12em] max-[600px]:top-[71%] max-[600px]:px-6 max-[600px]:py-2.5 max-[600px]:text-[13px]"
          >
            FAQ
          </Link>

          <EndermanTeleport sectionName="Amethyst Geode" initialLeft={22} />
        </section>
      </div>
    </div>
    </section>
  );
}
