import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { HERO_BG_IMAGE } from '../../lib/frames';
import { ASSETS } from '../../lib/assets';
import { handleImgErrorRetry } from '../../lib/assetLoader';

const LEAF_PALETTES = [
  ['#4f9a3a', '#7bc95e', '#2f6b24'],
  ['#5fae45', '#8fd96f', '#3a7a2a'],
  ['#3f8a32', '#68b74f', '#256020'],
  ['#76b947', '#a5e06f', '#4c8a2c'],
];
const QUARTER_TURN = Math.PI / 4;
const randBetween = (min: number, max: number) => min + Math.random() * (max - min);

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  wobbleAmp: number;
  wobbleSpeed: number;
  phase: number;
  age: number;
  palette: string[];
  alpha: number;
  delay: number;
}

function drawLeaf(ctx: CanvasRenderingContext2D, p: LeafParticle) {
  const w = p.size;
  const h = p.size * 0.7;
  const border = Math.max(2, Math.round(p.size / 4));
  ctx.save();
  ctx.translate(Math.round(p.x), Math.round(p.y));
  ctx.rotate(Math.round(p.rot / QUARTER_TURN) * QUARTER_TURN);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = p.palette[0];
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = p.palette[1];
  ctx.fillRect(-w / 2, -h / 2, w, border);
  ctx.fillRect(-w / 2, -h / 2, border, h);
  ctx.fillStyle = p.palette[2];
  ctx.fillRect(-w / 2, h / 2 - border, w, border);
  ctx.fillRect(w / 2 - border, -h / 2, border, h);
  ctx.restore();
}

export function VoxelLeaves({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = containerRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles: LeafParticle[] = [];
    let rafId: number | null = null;
    let lastTime = 0;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let active = false;

    const resize = () => {
      const dpr = window.innerWidth < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      ctx.clearRect(0, 0, width, height);
      particles = particles.filter((p) => {
        if (p.delay > 0) {
          p.delay -= dt * 1000;
          return true;
        }
        p.age += dt;
        const wobble = Math.sin(p.age * p.wobbleSpeed + p.phase) * p.wobbleAmp;
        p.x += (p.vx + wobble * 0.7) * dt;
        p.y += (p.vy + wobble * 0.7) * dt;
        p.rot += p.rotSpeed * dt;
        drawLeaf(ctx, p);
        return p.y < height + 40 && p.x > -60;
      });
      if (particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const spawnBurst = () => {
      if (!active) return;
      const count =
        window.innerWidth < 768
          ? Math.random() < 0.5
            ? 2
            : 3
          : Math.random() < 0.5
            ? 5
            : 6;
      const baseStartX = randBetween(0.65 * width, 1 * width);
      const baseEndX = randBetween(0, 0.3 * width);
      for (let i = 0; i < count; i++) {
        const sx = baseStartX + randBetween(-60, 60);
        const sy = -randBetween(20, 90);
        const ex = baseEndX + randBetween(-60, 60);
        const ey = height + 40;
        const dur = randBetween(1.6, 2.4);
        particles.push({
          x: sx,
          y: sy,
          vx: (ex - sx) / dur,
          vy: (ey - sy) / dur,
          size: randBetween(9, 15),
          rot: randBetween(0, Math.PI * 2),
          rotSpeed: randBetween(-6, 6),
          wobbleAmp: randBetween(15, 40),
          wobbleSpeed: randBetween(4, 8),
          phase: randBetween(0, Math.PI * 2),
          age: 0,
          palette: LEAF_PALETTES[Math.floor(Math.random() * LEAF_PALETTES.length)],
          alpha: randBetween(0.85, 1),
          delay: randBetween(0, 700),
        });
      }
      ensureLoop();
      timerId = setTimeout(spawnBurst, randBetween(5000, 9000));
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!active) {
          active = true;
          timerId = setTimeout(spawnBurst, 1500);
        }
      } else {
        active = false;
        if (timerId) clearTimeout(timerId);
        timerId = null;
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
        particles = [];
        ctx.clearRect(0, 0, width, height);
      }
    });

    resize();
    window.addEventListener('resize', resize);
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (timerId) clearTimeout(timerId);
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div ref={containerRef}>
      {children}
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40" />
    </div>
  );
}

const REG_HINT = 'Last date to register: 15th February';
const REGISTER_ROUTE = '/register';
const PS_ROUTE = '/events';
const TARGET_DATE = '2027-02-26T09:00:00+05:30';

const BTN_CLASSES = [
  'group relative w-full overflow-hidden border-4 border-black bg-[var(--bg)] text-center uppercase text-white',
  'px-[22px] py-[14px] text-[10px] sm:px-7 sm:py-4 sm:text-[13px]',
  "font-['Press_Start_2P',monospace]",
  '[text-shadow:2px_2px_0_rgba(0,0,0,0.55)]',
  'shadow-[inset_4px_4px_0_rgba(255,255,255,0.38),inset_-4px_-4px_0_rgba(0,0,0,0.38),0_6px_0_rgba(0,0,0,0.4)]',
  'transition-[filter] duration-150 ease-in-out hover:brightness-[1.2]',
].join(' ');

const HERO_KEYFRAMES = `
@keyframes mc-nudge-right { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(4px); } }
@keyframes mc-nudge-left { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(-4px); } }
@keyframes mc-twinkle { 0%, 100% { opacity: 0; transform: scale(0.4); } 50% { opacity: 1; transform: scale(1); } }
@keyframes mc-cd-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }
.mc-cd-slot {
  font-family: 'Press Start 2P', monospace;
  font-size: 22px;
  line-height: 1;
  padding: 14px 12px;
  display: flex;
  background: repeating-linear-gradient(0deg, rgba(255,220,165,.04) 0 4px, transparent 4px 8px), #2b1c12;
  border: 4px solid;
  border-color: #160d07 #6e4a2e #6e4a2e #160d07;
  box-shadow: 0 8px 0 rgba(0,0,0,.45);
  text-shadow: 3px 3px 0 #000;
}
.mc-cd-label {
  font-family: 'Press Start 2P', monospace;
  font-size: 9px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #e8e8e8;
  text-shadow: 2px 2px 0 #000;
}
.mc-cd-colon {
  font-family: 'Press Start 2P', monospace;
  font-size: 20px;
  color: #fff;
  text-shadow: 3px 3px 0 #000;
  padding-top: 16px;
  animation: mc-cd-blink 1s steps(1) infinite;
}
@media (min-width: 640px) {
  .mc-cd-slot { font-size: 36px; padding: 20px 18px; }
  .mc-cd-label { font-size: 11px; }
  .mc-cd-colon { font-size: 32px; padding-top: 26px; }
}
@media (min-width: 1024px) {
  .mc-cd-slot { font-size: 44px; }
}
`;

function ButtonInner({ children, hint, icon }: { children: React.ReactNode; hint?: string; icon?: React.ReactNode }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 -translate-x-3 text-[10px] text-yellow-300 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:left-3 sm:text-xs"
      >
        <span className="inline-block group-hover:[animation:mc-nudge-right_0.7s_steps(4)_infinite]">▶</span>
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 translate-x-3 text-[10px] text-yellow-300 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:right-3 sm:text-xs"
      >
        <span className="inline-block group-hover:[animation:mc-nudge-left_0.7s_steps(4)_infinite]">◀</span>
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1 top-1 h-1.5 w-1.5 bg-white opacity-0 group-hover:[animation:mc-twinkle_0.9s_steps(3)_infinite]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 top-1 h-1.5 w-1.5 bg-yellow-200 opacity-0 group-hover:[animation:mc-twinkle_0.9s_steps(3)_0.3s_infinite]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 left-1 h-1.5 w-1.5 bg-yellow-200 opacity-0 group-hover:[animation:mc-twinkle_0.9s_steps(3)_0.6s_infinite]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 right-1 h-1.5 w-1.5 bg-white opacity-0 group-hover:[animation:mc-twinkle_0.9s_steps(3)_0.15s_infinite]"
      />
      <span className="relative block px-4 sm:px-5">
        <span className="block transition-all duration-300 ease-out group-hover:-translate-y-full group-hover:opacity-0">
          {icon && <span className="mr-2">{icon}</span>}
          {children}
        </span>
        {hint && (
          <span
            aria-hidden="true"
            className="absolute inset-0 flex translate-y-full items-center justify-center text-[8px] leading-snug text-yellow-200 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 sm:text-[10px]"
          >
            {hint}
          </span>
        )}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-1 w-full origin-left scale-x-0 bg-yellow-300 transition-transform duration-500 ease-out group-hover:scale-x-100"
      />
    </>
  );
}

function HeroButton({
  to,
  children,
  color = '#8c5628',
  disabled = false,
  delay = 0,
  hint,
  icon,
}: {
  to: string;
  children: React.ReactNode;
  color?: string;
  disabled?: boolean;
  delay?: number;
  hint?: string;
  icon?: React.ReactNode;
}) {
  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: disabled ? 0.65 : 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileTap={disabled ? undefined : { scale: 0.96, y: 2 }}
    >
      {disabled ? (
        <span aria-disabled="true" className={`${BTN_CLASSES.replace('group ', '')} block cursor-not-allowed`} style={{ '--bg': color } as React.CSSProperties}>
          {children}
        </span>
      ) : (
        <Link to={to} aria-label={hint ? `${String(children)} - ${hint}` : undefined} className={`${BTN_CLASSES} block cursor-pointer`} style={{ '--bg': color } as React.CSSProperties}>
          <ButtonInner hint={hint} icon={icon}>
            {children}
          </ButtonInner>
        </Link>
      )}
    </motion.div>
  );
}

function pad2(v: number) {
  return String(v).padStart(2, '0');
}

function getCountdownParts(targetDate: string) {
  const diff = Math.max(0, new Date(targetDate).getTime() - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
    done: diff === 0,
  };
}

function DigitRoller({ value, accent }: { value: string; accent?: string }) {
  return (
    <span className="relative inline-block h-[1.25em] w-[1.05em] overflow-hidden text-center align-top">
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          className="absolute inset-0 flex items-center justify-center"
          style={{ color: accent || '#fff' }}
          initial={{ y: '-100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function CountdownSlot({ value, label, accent, index }: { value: number; label: string; accent?: string; index: number }) {
  const digits = pad2(value).split('');
  return (
    <motion.div
      className="cd-slot flex flex-col items-center gap-3"
      initial={{ y: 50, opacity: 0, scale: 0.7 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.5 + index * 0.12, type: 'spring', bounce: 0.45 }}
    >
      <div className="mc-cd-slot">
        {digits.map((d, i) => (
          <DigitRoller key={`${label}-${i}`} value={d} accent={accent} />
        ))}
      </div>
      <span className="mc-cd-label">{label}</span>
    </motion.div>
  );
}

function CountdownTimer({ targetDate = TARGET_DATE }: { targetDate?: string }) {
  const [timeLeft, setTimeLeft] = useState(() => getCountdownParts(targetDate));

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getCountdownParts(targetDate)), 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return (
    <div className="flex flex-col items-center">
      {timeLeft.done ? (
        <p className="mc-cd-label !text-base sm:!text-xl">The game has begun!</p>
      ) : (
        <div className="flex scale-75 items-start justify-center gap-1.5 sm:scale-100 sm:gap-4">
          <CountdownSlot value={timeLeft.days} label="Days" index={0} />
          <span className="mc-cd-colon">:</span>
          <CountdownSlot value={timeLeft.hours} label="Hours" index={1} />
          <span className="mc-cd-colon">:</span>
          <CountdownSlot value={timeLeft.minutes} label="Min" index={2} />
          <span className="mc-cd-colon">:</span>
          <CountdownSlot value={timeLeft.seconds} label="Sec" accent="#7cfc00" index={3} />
        </div>
      )}
    </div>
  );
}

export default function ScrollHero() {
  return (
    <section id="home" className="relative z-0 flex min-h-screen w-full items-center justify-center overflow-hidden">
      <style>{HERO_KEYFRAMES}</style>
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src={HERO_BG_IMAGE}
          alt=""
          loading="eager"
          decoding="async"
          onError={(e) => handleImgErrorRetry(e)}
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
        />
      </div>

      <div className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center gap-5 px-4 pt-24 pb-10 sm:gap-6 sm:pt-28 lg:pb-8">
        <div className="mt-10 flex flex-col items-center sm:mt-14 md:mt-16 lg:mt-20">
          <motion.p
            className="pointer-events-none relative z-10 mb-2 select-none border-2 border-[#160d07] bg-[#2b1c12]/90 px-3 py-1.5 text-center font-['Press_Start_2P',monospace] text-[7px] uppercase leading-relaxed tracking-[0.16em] shadow-[inset_0_2px_0_rgba(255,220,165,0.22),0_4px_0_rgba(0,0,0,0.65)] [text-shadow:2px_2px_0_#000] sm:mb-3 sm:px-4 sm:py-2 sm:text-[9px] md:text-[10px] lg:text-[11px] xl:text-[12px]"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
          >
            <span className="text-[#55ff55]">ROBOSTREAKS PRESENTS</span>
          </motion.p>
          <motion.img
            src={ASSETS.heroLogo}
            alt="ROBOMANIA 2K27"
            width={1920}
            height={560}
            loading="eager"
            decoding="async"
            onError={(e) => handleImgErrorRetry(e)}
            className="pointer-events-none select-none mx-auto h-36 w-auto max-w-[92vw] object-contain sm:h-48 md:h-60 lg:h-[210px] drop-shadow-[0_10px_0_rgba(0,0,0,0.35)] will-change-transform"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ opacity: { duration: 0.6 }, scale: { type: 'spring', stiffness: 120, damping: 12 } }}
          />
        </div>
        <div className="-mt-2 flex flex-col items-center gap-4 sm:-mt-4 sm:flex-col sm:gap-5 md:-mt-6">
          <div className="flex w-full flex-col items-center gap-2 sm:gap-3">
            <HeroButton to={REGISTER_ROUTE} color="#3d8c2a" disabled={false} delay={0.4} hint="Join ROBOMANIA 2K27!">
              Register Now
            </HeroButton>
            <motion.p
              className="pointer-events-none select-none text-center font-['Press_Start_2P',monospace] text-[8px] uppercase leading-relaxed text-yellow-300 [text-shadow:2px_2px_0_rgba(0,0,0,0.8)] sm:text-[10px]"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              {REG_HINT}
            </motion.p>
          </div>
          <div className="w-full">
            <HeroButton to={PS_ROUTE} color="#3e5c76" delay={0.6} hint="Explore all 4 events">
              View Robomania Events
            </HeroButton>
          </div>
        </div>
        <CountdownTimer />
      </div>
    </section>
  );
}
