import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { HERO_FRAMES } from '../../lib/frames';
import { ASSETS } from '../../lib/assets';
import { getCachedImage, handleImgErrorRetry, loadImageWithRetry } from '../../lib/assetLoader';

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

const FRAME_COUNT = HERO_FRAMES.length;
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

interface ScrollCanvasProps {
  children: React.ReactNode;
  poster?: string;
  scrollHeight?: string;
  holdScreens?: number;
  onProgress?: (info: { progress: number; frame: number; frameIndex: number; frameCount: number }) => void;
}

function ScrollCanvas({
  children,
  poster,
  scrollHeight = '400vh',
  holdScreens = 0,
  onProgress,
}: ScrollCanvasProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | undefined)[]>(Array(FRAME_COUNT));
  const drawnIndexRef = useRef(-1);
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const readySetRef = useRef(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const progressCbRef = useRef(onProgress);
  const rafRef = useRef(0);
  const boundsRef = useRef({ top: 0, height: 0, scrollable: 1 });

  useEffect(() => {
    progressCbRef.current = onProgress;
  }, [onProgress]);

  const drawFrame = useCallback((idx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let i = idx;
    while (i >= 0) {
      const img = imagesRef.current[i];
      if (img && img.complete && img.naturalWidth) break;
      i--;
    }
    if (i < 0) return;
    const img = imagesRef.current[i];
    if (!img) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const cw = canvas.width;
    const ch = canvas.height;
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const dw = Math.round(img.naturalWidth * scale);
    const dh = Math.round(img.naturalHeight * scale);
    const dx = Math.round((cw - dw) / 2);
    const dy = Math.round((ch - dh) / 2);
    ctx.drawImage(img, dx, dy, dw, dh);
    drawnIndexRef.current = idx;
    if (!readySetRef.current) {
      readySetRef.current = true;
      setCanvasReady(true);
    }
  }, []);

  const loadingIndicesRef = useRef<Set<number>>(new Set());

  const loadFrame = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= FRAME_COUNT) return;
      const existing = imagesRef.current[idx];
      if (existing && existing.complete && existing.naturalWidth > 0) return existing;

      const url = HERO_FRAMES[idx];
      const cached = getCachedImage(url);
      if (cached) {
        imagesRef.current[idx] = cached;
        const cur = Math.round(currentFrameRef.current);
        if (idx === cur || (idx === 0 && drawnIndexRef.current === -1)) {
          drawFrame(cur);
        }
        return cached;
      }

      if (loadingIndicesRef.current.has(idx)) return;
      loadingIndicesRef.current.add(idx);

      void loadImageWithRetry(url, { maxRetries: 3, timeoutMs: 15000 }).then((img) => {
        loadingIndicesRef.current.delete(idx);
        if (!img) return;
        imagesRef.current[idx] = img;
        const cur = Math.round(currentFrameRef.current);
        if (idx === cur || Math.abs(idx - cur) <= 2 || (idx === 0 && drawnIndexRef.current === -1)) {
          drawFrame(cur);
        }
      });
      return undefined;
    },
    [drawFrame]
  );

  const preloadWindow = useCallback(
    (center: number, ahead = 15, behind = 5) => {
      const start = Math.max(0, center - behind);
      const end = Math.min(FRAME_COUNT - 1, center + ahead);
      for (let i = start; i <= end; i++) {
        loadFrame(i);
      }
    },
    [loadFrame]
  );

  useEffect(() => {
    for (let i = 0; i < Math.min(18, FRAME_COUNT); i++) {
      loadFrame(i);
    }
    let cursor = 18;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const batch = () => {
      if (cursor >= FRAME_COUNT) return;
      const next = Math.min(cursor + 6, FRAME_COUNT);
      for (let i = cursor; i < next; i++) loadFrame(i);
      cursor = next;
      if (cursor < FRAME_COUNT) timer = setTimeout(batch, 60);
    };
    timer = setTimeout(batch, 400);
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [loadFrame]);

  useEffect(() => {
    const onResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const cap = window.innerWidth < 768 ? 1 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, cap);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      drawFrame(Math.round(currentFrameRef.current));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [drawFrame]);

  useEffect(() => {
    const measure = () => {
      const el = outerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const top = rect.top + scrollY;
      const height = el.offsetHeight || rect.height;
      const holdPx = holdScreens * window.innerHeight;
      const scrollable = Math.max(height - window.innerHeight - holdPx, 1);
      boundsRef.current = { top, height, scrollable };
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [holdScreens]);

  useEffect(() => {
    let animating = false;
    const loop = () => {
      const target = targetFrameRef.current;
      const diff = target - currentFrameRef.current;
      if (Math.abs(diff) > 0.005) {
        currentFrameRef.current += diff * 0.22;
        if (Math.abs(target - currentFrameRef.current) < 0.01) {
          currentFrameRef.current = target;
        }
      } else {
        currentFrameRef.current = target;
      }
      const cur = currentFrameRef.current;
      const rounded = Math.round(cur);
      if (rounded !== drawnIndexRef.current) {
        drawFrame(rounded);
      }
      if (progressCbRef.current) {
        const progress = clamp(cur / (FRAME_COUNT - 1), 0, 1);
        progressCbRef.current({ progress, frame: cur, frameIndex: rounded, frameCount: FRAME_COUNT });
      }
      if (Math.abs(target - currentFrameRef.current) > 0.005) {
        rafRef.current = requestAnimationFrame(loop);
      } else {
        animating = false;
        rafRef.current = 0;
      }
    };

    const startLoop = () => {
      if (!animating) {
        animating = true;
        rafRef.current = requestAnimationFrame(loop);
      }
    };

    const onScroll = () => {
      const { top, scrollable } = boundsRef.current;
      const sy = window.scrollY || document.documentElement.scrollTop || 0;
      const frame = clamp((sy - top) / scrollable, 0, 1) * (FRAME_COUNT - 1);
      targetFrameRef.current = frame;
      preloadWindow(Math.round(frame), 15, 5);
      startLoop();
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [drawFrame, preloadWindow]);

  return (
    <div ref={outerRef} className="relative w-full" style={{ height: `calc(${scrollHeight} + ${(1 + holdScreens) * 100}vh)` }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden">
          {poster && (
            <img
              src={poster}
              alt=""
              loading="eager"
              decoding="async"
              onError={(e) => handleImgErrorRetry(e)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${canvasReady ? 'opacity-100' : 'opacity-0'}`}
          />
        </div>
        <div className="relative z-10 h-full w-full">{children}</div>
      </div>
    </div>
  );
}

const EASE_FNS = {
  linear: (t: number) => t,
  smooth: (t: number) => 0.5 - Math.cos(Math.PI * t) / 2,
  snappy: (t: number) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2),
};
const BAND_STOPS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const clampRange = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
let parseCtx: CanvasRenderingContext2D | null = null;

function parseRgba(color: string): [number, number, number, number] | null {
  if (typeof document === 'undefined') return null;
  if (!parseCtx) parseCtx = document.createElement('canvas').getContext('2d');
  if (!parseCtx) return null;
  parseCtx.fillStyle = '#000000';
  parseCtx.fillStyle = color;
  const parsed = String(parseCtx.fillStyle);
  if (parsed.startsWith('#')) {
    return [
      parseInt(parsed.slice(1, 3), 16),
      parseInt(parsed.slice(3, 5), 16),
      parseInt(parsed.slice(5, 7), 16),
      1,
    ];
  }
  const m = parsed.match(/[\d.]+/g);
  if (!m || m.length < 3) return null;
  return [Number(m[0]), Number(m[1]), Number(m[2]), m.length > 3 ? Number(m[3]) : 1];
}

function blendRgba(a: [number, number, number, number], b: [number, number, number, number], t: number) {
  const gammaMix = (c1: number, c2: number) =>
    Math.round(((c1 / 255) ** 2.2 * (1 - t) + (c2 / 255) ** 2.2 * t) ** (1 / 2.2) * 255);
  const alpha = a[3] * (1 - t) + b[3] * t;
  if (alpha <= 0) return 'rgba(0, 0, 0, 0)';
  const premultMix = (c1: number, c2: number) => (c1 * a[3] * (1 - t) + c2 * b[3] * t) / alpha;
  const r = a[3] === b[3] ? gammaMix(a[0], b[0]) : Math.round(premultMix(a[0], b[0]));
  const g = a[3] === b[3] ? gammaMix(a[1], b[1]) : Math.round(premultMix(a[1], b[1]));
  const bl = a[3] === b[3] ? gammaMix(a[2], b[2]) : Math.round(premultMix(a[2], b[2]));
  return `rgba(${r}, ${g}, ${bl}, ${Math.round(alpha * 1000) / 1000})`;
}

interface ShimmerTextProps {
  text?: string;
  children?: React.ReactNode;
  color?: string;
  shineColor?: string;
  speed?: number;
  delay?: number;
  angle?: number;
  shineWidth?: number;
  softness?: number;
  bands?: number;
  glow?: number;
  direction?: 'left' | 'right';
  easing?: 'linear' | 'smooth' | 'snappy';
  trigger?: 'loop' | 'hover' | 'view';
  yoyo?: boolean;
  followPointer?: boolean;
  pauseOnHover?: boolean;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

function ShimmerText({
  text,
  children,
  color = '#b5b5b5',
  shineColor = '#ffffff',
  speed = 2,
  delay = 0,
  angle = 120,
  shineWidth = 40,
  softness = 0.8,
  bands = 1,
  glow = 0,
  direction = 'left',
  easing = 'smooth',
  trigger = 'loop',
  yoyo = false,
  followPointer = false,
  pauseOnHover = false,
  disabled = false,
  className = '',
  style,
}: ShimmerTextProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const cfgRef = useRef({
    color,
    shineColor,
    speed: Math.max(0.1, speed),
    delay: Math.max(0, delay),
    angle,
    shineWidth: clampRange(shineWidth, 2, 200),
    softness: clampRange(softness, 0, 1),
    bands: clampRange(Math.round(bands), 1, 3),
    glow: clampRange(glow, 0, 1),
    sign: direction === 'right' ? 1 : -1,
    ease: EASE_FNS[easing] ?? EASE_FNS.smooth,
    trigger,
    yoyo,
    followPointer,
    pauseOnHover,
    disabled,
  });

  cfgRef.current = {
    color,
    shineColor,
    speed: Math.max(0.1, speed),
    delay: Math.max(0, delay),
    angle,
    shineWidth: clampRange(shineWidth, 2, 200),
    softness: clampRange(softness, 0, 1),
    bands: clampRange(Math.round(bands), 1, 3),
    glow: clampRange(glow, 0, 1),
    sign: direction === 'right' ? 1 : -1,
    ease: EASE_FNS[easing] ?? EASE_FNS.smooth,
    trigger,
    yoyo,
    followPointer,
    pauseOnHover,
    disabled,
  };

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const state = {
      pos: null as number | null,
      vel: 0,
      phase: 'idle' as 'idle' | 'sweep' | 'wait' | 'follow',
      from: 0,
      to: 0,
      start: 0,
      duration: 1,
      resume: 0,
      flip: false,
      inside: false,
      target: 0,
      visible: true,
      seen: false,
      colors: '',
    };
    let baseRgba: [number, number, number, number] | null = null;
    let shineRgba: [number, number, number, number] | null = null;
    let glowTransparent: [number, number, number, number] | null = null;
    let rafId = 0;
    let timerId = 0;
    let lastTs = 0;
    let mounted = true;

    const getPad = () => {
      const c = cfgRef.current;
      return c.shineWidth / 2 + (c.bands - 1) * c.shineWidth * 1.3 + 2;
    };
    const startEdge = () => (cfgRef.current.sign > 0 ? -getPad() : 100 + getPad());
    const endEdge = () => (cfgRef.current.sign > 0 ? 100 + getPad() : -getPad());
    const pointerEdge = () => (state.target < 50 ? -getPad() : 100 + getPad());

    const makeGradient = (pos: number, base: [number, number, number, number]) => {
      const c = cfgRef.current;
      const half = c.shineWidth / 2;
      const core = half * (1 - c.softness);
      const feather = half - core;
      const stops: [number, number][] = [];
      for (let b = 0; b < c.bands; b++) {
        const center = pos - c.sign * b * c.shineWidth * 1.3;
        const strength = 1 - b * 0.28;
        for (const dir of [-1, 1]) {
          for (const k of BAND_STOPS) {
            const p = center + dir * (core + feather * (1 - k));
            const w = k * k * (3 - 2 * k) * strength;
            stops.push([p, w]);
          }
        }
      }
      stops.sort((x, y) => x[0] - y[0]);
      const middle = stops.map(([p, w]) => `${blendRgba(base, shineRgba!, w)} ${p.toFixed(2)}%`);
      return `linear-gradient(${c.angle}deg, ${blendRgba(base, shineRgba!, 0)} 0%, ${middle.join(', ')}, ${blendRgba(base, shineRgba!, 0)} 100%)`;
    };

    const paint = () => {
      const c = cfgRef.current;
      const key = `${c.color}|${c.shineColor}`;
      if (key !== state.colors) {
        state.colors = key;
        baseRgba = parseRgba(c.color);
        shineRgba = parseRgba(c.shineColor);
        glowTransparent = shineRgba ? [shineRgba[0], shineRgba[1], shineRgba[2], 0] : null;
      }
      if (!baseRgba || !shineRgba) {
        el.style.backgroundImage = `linear-gradient(${c.color}, ${c.color})`;
      } else if (state.pos === null || c.disabled) {
        el.style.backgroundImage = `linear-gradient(${c.color}, ${c.color})`;
        if (glowRef.current) glowRef.current.style.backgroundImage = 'none';
      } else {
        el.style.backgroundImage = makeGradient(state.pos, baseRgba);
        if (glowRef.current && glowTransparent) {
          glowRef.current.style.backgroundImage = makeGradient(state.pos, glowTransparent);
          glowRef.current.style.opacity = String(c.glow);
        }
      }
    };

    const beginSweep = (from: number, to: number, now: number) => {
      const c = cfgRef.current;
      const span = Math.abs(endEdge() - startEdge()) || 1;
      state.phase = 'sweep';
      state.from = from;
      state.to = to;
      state.start = now;
      state.duration = c.speed * 1000 * Math.max(0.15, Math.abs(to - from) / span);
    };

    const kick = () => {
      if (!rafId && mounted) {
        window.clearTimeout(timerId);
        timerId = 0;
        lastTs = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const step = (now: number) => {
      rafId = 0;
      if (!mounted) return;
      const c = cfgRef.current;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (c.disabled) {
        state.pos = null;
        state.phase = 'idle';
        paint();
      } else if (c.followPointer && state.inside) {
        if (state.pos === null) state.pos = pointerEdge();
        state.vel += ((state.target - state.pos) * 220 - state.vel * 2 * Math.sqrt(220)) * dt;
        state.pos += state.vel * dt;
        state.phase = 'follow';
        paint();
        rafId = requestAnimationFrame(step);
      } else {
        if (state.phase === 'follow') {
          state.vel = 0;
          beginSweep(state.pos ?? pointerEdge(), pointerEdge(), now);
        }
        if (state.phase === 'sweep') {
          if (c.pauseOnHover && state.inside) {
            state.start += dt * 1000;
            rafId = requestAnimationFrame(step);
            return;
          }
          const t = clampRange((now - state.start) / state.duration, 0, 1);
          state.pos = state.from + (state.to - state.from) * c.ease(t);
          paint();
          if (t < 1) {
            rafId = requestAnimationFrame(step);
            return;
          }
          if (c.trigger !== 'loop' || reduced) {
            state.phase = 'idle';
            state.pos = null;
            paint();
            return;
          }
          state.phase = 'wait';
          state.resume = now + c.delay * 1000;
        }
        if (state.phase === 'wait') {
          if (!state.visible) return;
          if (now < state.resume) {
            window.clearTimeout(timerId);
            timerId = window.setTimeout(kick, state.resume - now);
            return;
          }
          if (c.yoyo) {
            state.flip = !state.flip;
            beginSweep(state.flip ? endEdge() : startEdge(), state.flip ? startEdge() : endEdge(), now);
          } else {
            beginSweep(startEdge(), endEdge(), now);
          }
          rafId = requestAnimationFrame(step);
        } else if (state.phase === 'idle' && c.trigger === 'loop' && !reduced && state.visible) {
          state.flip = false;
          beginSweep(startEdge(), endEdge(), now);
          rafId = requestAnimationFrame(step);
        }
      }
    };

    const io = new IntersectionObserver((entries) => {
      state.visible = entries.some((e) => e.isIntersecting);
      const c = cfgRef.current;
      if (state.visible) {
        if (c.trigger === 'view' && !state.seen && !reduced && !c.disabled) {
          state.seen = true;
          beginSweep(startEdge(), endEdge(), performance.now());
        }
        kick();
      }
    });
    io.observe(el);
    paint();
    kick();

    return () => {
      mounted = false;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      io.disconnect();
    };
  }, []);

  const content = children ?? text;
  return (
    <span
      ref={spanRef}
      className={`relative inline-block bg-no-repeat [background-size:100%_100%] bg-clip-text [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] ${className}`}
      style={{ backgroundImage: `linear-gradient(${color}, ${color})`, ...style }}
    >
      {content}
      {glow > 0 && (
        <span
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none bg-no-repeat [background-size:100%_100%] bg-clip-text [-webkit-background-clip:text] [filter:blur(0.14em)]"
        >
          {content}
        </span>
      )}
    </span>
  );
}

const REG_HINT = 'Last date to register: 15th February';
const REGISTER_ROUTE = '/register';
const PS_ROUTE = '/events';
const LOGIN_ROUTE = '/login';
const ZOOM_OUT_FRAME = 80;
const ZOOM_DESKTOP = 6.5;
const ZOOM_MOBILE = 2.5;
const SLOGAN_FRAME = 115;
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
  const heroBoxRef = useRef<HTMLDivElement>(null);
  const midBtnRef = useRef<HTMLDivElement>(null);
  const botBtnRef = useRef<HTMLDivElement>(null);
  const sloganRef = useRef<HTMLDivElement>(null);
  const originRef = useRef({ x: 50, y: 54 });
  const frameRef = useRef(0);
  const [showSlogan, setShowSlogan] = useState(false);
  const sloganStateRef = useRef(false);

  const updateOrigin = useCallback(() => {
    if (!heroBoxRef.current || !midBtnRef.current || !botBtnRef.current || frameRef.current > 0.5) return;
    const rMid = midBtnRef.current.getBoundingClientRect();
    const rBot = botBtnRef.current.getBoundingClientRect();
    const rBox = heroBoxRef.current.getBoundingClientRect();
    if (rBox.width > 0 && rBox.height > 0) {
      const cx = (rMid.left + rMid.right) / 2;
      const cy = (rMid.bottom + rBot.top) / 2;
      const ox = ((cx - rBox.left) / rBox.width) * 100;
      const oy = ((cy - rBox.top) / rBox.height) * 100;
      if (Number.isFinite(ox) && Number.isFinite(oy)) {
        originRef.current = { x: ox, y: oy };
        heroBoxRef.current.style.transformOrigin = `${ox.toFixed(2)}% ${oy.toFixed(2)}%`;
      }
    }
  }, []);

  const handleProgress = useCallback(({ frame }: { frame: number }) => {
    frameRef.current = frame;
    const box = heroBoxRef.current;
    if (box) {
      const zoomMax = window.innerWidth < 768 ? ZOOM_MOBILE : ZOOM_DESKTOP;
      if (frame <= 0.5) {
        box.style.transform = '';
        box.style.opacity = '';
        box.style.visibility = '';
        box.style.pointerEvents = '';
      } else {
        const t = Math.min(frame / ZOOM_OUT_FRAME, 1);
        if (t >= 1) {
          box.style.opacity = '0';
          box.style.visibility = 'hidden';
          box.style.pointerEvents = 'none';
          box.style.transform = `scale3d(${zoomMax}, ${zoomMax}, 1)`;
        } else {
          const scale = 1 + t ** 2.2 * (zoomMax - 1);
          let alpha = 1;
          if (t > 0.45) {
            const fadeT = (t - 0.45) / 0.55;
            alpha = Math.max(0, 1 - fadeT ** 1.4);
          }
          if (alpha <= 0.02) {
            box.style.opacity = '0';
            box.style.visibility = 'hidden';
            box.style.pointerEvents = 'none';
          } else {
            box.style.visibility = 'visible';
            box.style.pointerEvents = 'auto';
            box.style.opacity = alpha.toFixed(3);
          }
          box.style.transform = `scale3d(${scale.toFixed(3)}, ${scale.toFixed(3)}, 1) translateZ(0)`;
        }
      }
    }

    const slog = sloganRef.current;
    if (slog) {
      if (frame < SLOGAN_FRAME) {
        slog.style.opacity = '0';
        slog.style.visibility = 'hidden';
      } else {
        slog.style.visibility = 'visible';
        const op = Math.min(Math.max((frame - SLOGAN_FRAME) / 11, 0), 1);
        slog.style.opacity = op.toFixed(3);
      }
    }

    const active = frame >= SLOGAN_FRAME;
    if (active !== sloganStateRef.current) {
      sloganStateRef.current = active;
      setShowSlogan(active);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(updateOrigin, 800);
    const onResize = () => {
      if (frameRef.current <= 0.5) updateOrigin();
      handleProgress({ frame: frameRef.current });
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [updateOrigin, handleProgress]);

  return (
    <section id="home" className="relative z-0 w-full">
      <style>{HERO_KEYFRAMES}</style>
      <ScrollCanvas poster={HERO_FRAMES[0]} scrollHeight="400vh" holdScreens={1} onProgress={handleProgress}>
        <div
          ref={heroBoxRef}
          className="flex h-full w-full flex-col items-center justify-center gap-5 px-4 pt-24 pb-10 sm:gap-6 sm:pt-28 lg:pb-8 will-change-[transform,opacity] transform-gpu [backface-visibility:hidden] [contain:layout_style]"
          style={{ transformOrigin: `${originRef.current.x}% ${originRef.current.y}%` }}
        >
          <div className="mt-10 flex flex-col items-center sm:mt-14 md:mt-16 lg:mt-20">
            <motion.p
              className="pointer-events-none relative z-10 mb-2 select-none border-2 border-[#160d07] bg-[#2b1c12]/90 px-3 py-1.5 text-center font-['Press_Start_2P',monospace] text-[7px] uppercase leading-relaxed tracking-[0.16em] shadow-[inset_0_2px_0_rgba(255,220,165,0.22),0_4px_0_rgba(0,0,0,0.65)] [text-shadow:2px_2px_0_#000] sm:mb-3 sm:px-4 sm:py-2 sm:text-[9px] md:text-[10px] lg:text-[11px] xl:text-[12px]"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
            >
              <span className="text-[#55ff55]">ROBOSTREAKS</span>{' '}
              <span className="text-[#ffffff]">PRESENTS</span>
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
          <div className="flex flex-col items-center gap-4 sm:flex-col sm:gap-5 -mt-2 sm:-mt-4 md:-mt-6">
            <div className="flex w-full flex-col items-center gap-2 sm:gap-3">
              <HeroButton to={REGISTER_ROUTE} color="#c97a16" disabled={false} delay={0.4} hint="Join ROBOMANIA 2K27!">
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
            <div ref={midBtnRef} className="w-full">
              <HeroButton to={PS_ROUTE} color="#3e5c76" delay={0.6} hint="Explore all 4 events">
                View Robomania Events
              </HeroButton>
            </div>
            <div ref={botBtnRef} className="w-full">
              <HeroButton to={LOGIN_ROUTE} color="#a83224" delay={0.8} hint="Enter team dashboard">
                Login
              </HeroButton>
            </div>
          </div>
          <CountdownTimer />
        </div>

        <div
          ref={sloganRef}
          className="pointer-events-none absolute inset-0 z-20 flex select-none items-center justify-center px-4 will-change-[opacity]"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          <div className="flex flex-col items-center justify-center gap-5 text-center font-['Press_Start_2P',monospace] text-2xl uppercase tracking-wider sm:gap-6 sm:text-4xl md:flex-row md:gap-6 md:text-2xl lg:gap-8 lg:text-3xl xl:text-4xl">
            {['LEARN.', 'INNOVATE.', 'EXCEL.'].map((word, wi) => (
              <span key={wi} className="inline-flex pb-2 pr-2">
                {word.split('').map((ch, ci) => (
                  <motion.span
                    key={ci}
                    className="inline-block [filter:drop-shadow(4px_4px_0px_#000000)]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: showSlogan ? 1 : 0 }}
                    transition={{
                      duration: showSlogan ? 0.7 : 0,
                      delay: showSlogan ? 0.15 + (wi * 3 + ci) * 0.06 : 0,
                      ease: 'easeOut',
                    }}
                  >
                    <ShimmerText
                      key={showSlogan ? 'on' : 'off'}
                      text={ch}
                      color="#FFE600"
                      shineColor="#FFFFFA"
                      speed={2.5}
                      delay={1}
                      glow={0.6}
                    />
                  </motion.span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </ScrollCanvas>
    </section>
  );
}
