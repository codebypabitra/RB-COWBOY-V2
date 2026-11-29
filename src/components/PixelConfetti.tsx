import React, { useEffect, useRef, useState } from 'react';

export type ConfettiVariant = 'celebration' | 'burst';

interface ConfettiEventDetail {
  variant: ConfettiVariant;
}

const CONFETTI_EVENT = 'robomania:pixel-confetti';

// Authentic Minecraft festive palette (Emerald, Gold, Diamond, Redstone, Amethyst, Quartz)
const PIXEL_PALETTE = [
  { main: '#55FF55', shade: '#1FA83B' }, // Emerald
  { main: '#FFD54F', shade: '#C98A00' }, // Gold
  { main: '#55FFFF', shade: '#0099BB' }, // Diamond
  { main: '#FF5555', shade: '#B51F29' }, // Redstone
  { main: '#C77DFF', shade: '#7B2CBF' }, // Amethyst
  { main: '#FFFFFF', shade: '#B8C4D0' }, // Quartz
  { main: '#FFAA00', shade: '#B36200' }, // Glowstone
];

type ParticleShape = 'block' | 'ribbon' | 'sparkle' | 'checker';

interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  wobblePhase: number;
  wobbleSpeed: number;
  stepAngle: number; // quantized 0..3 (90 deg steps for sharp pixel tumble)
  spinTick: number;
  spinRate: number;
  unit: number; // base pixel block unit (4 or 5 px)
  shape: ParticleShape;
  color: { main: string; shade: string };
  alpha: number;
  age: number;
  maxAge: number;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Triggers a fullscreen Minecraft pixel-art confetti burst.
 * Safe to call from anywhere in the app; respects prefers-reduced-motion.
 */
export function triggerPixelConfetti(variant: ConfettiVariant = 'celebration'): void {
  if (typeof window === 'undefined' || prefersReducedMotion()) return;
  window.dispatchEvent(
    new CustomEvent<ConfettiEventDetail>(CONFETTI_EVENT, {
      detail: { variant },
    })
  );
}

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function spawnParticle(
  x: number,
  y: number,
  vx: number,
  vy: number,
  maxAge = 185
): PixelParticle {
  const shapes: ParticleShape[] = ['block', 'ribbon', 'ribbon', 'sparkle', 'checker'];
  return {
    x,
    y,
    vx,
    vy,
    gravity: 0.24 + Math.random() * 0.12,
    drag: 0.985 - Math.random() * 0.008,
    wobblePhase: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.08 + Math.random() * 0.08,
    stepAngle: Math.floor(Math.random() * 4),
    spinTick: 0,
    spinRate: 4 + Math.floor(Math.random() * 7),
    unit: Math.random() > 0.35 ? 4 : 5,
    shape: randomFrom(shapes),
    color: randomFrom(PIXEL_PALETTE),
    alpha: 1,
    age: 0,
    maxAge: maxAge + Math.floor(Math.random() * 45),
  };
}

function createBurstParticles(
  width: number,
  height: number,
  variant: ConfettiVariant
): PixelParticle[] {
  const list: PixelParticle[] = [];
  const isCompact = width < 640;
  const sideSpread = isCompact ? 7.5 : 13.5;
  const launchVyBase = isCompact ? -13.5 : -16.5;

  // 1. Left bottom pixel cannon
  const leftCount = variant === 'celebration' ? (isCompact ? 34 : 52) : isCompact ? 24 : 36;
  for (let i = 0; i < leftCount; i++) {
    const vx = 2.4 + Math.random() * sideSpread;
    const vy = launchVyBase - Math.random() * 7.5;
    list.push(
      spawnParticle(
        Math.min(width * 0.14, 96) + (Math.random() - 0.5) * 28,
        height * (0.78 + Math.random() * 0.12),
        vx,
        vy,
        variant === 'celebration' ? 195 : 160
      )
    );
  }

  // 2. Right bottom pixel cannon
  const rightCount = variant === 'celebration' ? (isCompact ? 34 : 52) : isCompact ? 24 : 36;
  for (let i = 0; i < rightCount; i++) {
    const vx = -(2.4 + Math.random() * sideSpread);
    const vy = launchVyBase - Math.random() * 7.5;
    list.push(
      spawnParticle(
        Math.max(width * 0.86, width - 96) + (Math.random() - 0.5) * 28,
        height * (0.78 + Math.random() * 0.12),
        vx,
        vy,
        variant === 'celebration' ? 195 : 160
      )
    );
  }

  // 3. Top sky pixel shower (more generous on registration celebration)
  const skyCount = variant === 'celebration' ? (isCompact ? 28 : 44) : isCompact ? 16 : 26;
  for (let i = 0; i < skyCount; i++) {
    const vx = (Math.random() - 0.5) * 5.2;
    const vy = 1.2 + Math.random() * 3.8;
    list.push(
      spawnParticle(
        width * (0.1 + Math.random() * 0.8),
        -12 - Math.random() * 90,
        vx,
        vy,
        variant === 'celebration' ? 210 : 170
      )
    );
  }

  return list;
}

function snap(val: number, grid = 2): number {
  return Math.round(val / grid) * grid;
}

function drawPixelParticle(ctx: CanvasRenderingContext2D, p: PixelParticle) {
  const px = snap(p.x, 2);
  const py = snap(p.y, 2);
  const u = p.unit;

  ctx.save();
  ctx.globalAlpha = p.alpha;

  if (p.shape === 'block') {
    const size = u * 2;
    // Crisp dark pixel border + colored block + subtle bevel
    ctx.fillStyle = '#090C08';
    ctx.fillRect(px - 1, py - 1, size + 2, size + 2);
    ctx.fillStyle = p.color.main;
    ctx.fillRect(px, py, size, size);
    ctx.fillStyle = p.color.shade;
    ctx.fillRect(px, py + size - Math.max(2, Math.floor(u * 0.6)), size, Math.max(2, Math.floor(u * 0.6)));
  } else if (p.shape === 'ribbon') {
    const horizontal = p.stepAngle % 2 === 0;
    const w = horizontal ? u * 3 : u * 1.5;
    const h = horizontal ? u * 1.5 : u * 3;
    ctx.fillStyle = '#090C08';
    ctx.fillRect(px - 1, py - 1, w + 2, h + 2);
    ctx.fillStyle = p.stepAngle < 2 ? p.color.main : p.color.shade;
    ctx.fillRect(px, py, w, h);
  } else if (p.shape === 'sparkle') {
    // 3x3 pixel plus/diamond sparkle
    ctx.fillStyle = p.color.main;
    ctx.fillRect(px, py - u, u, u * 3);
    ctx.fillRect(px - u, py, u * 3, u);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px, py, u, u);
  } else {
    // 2x2 diagonal checkerboard pixel pair
    ctx.fillStyle = p.color.main;
    ctx.fillRect(px, py, u, u);
    ctx.fillRect(px + u, py + u, u, u);
    ctx.fillStyle = p.color.shade;
    ctx.fillRect(px + u, py, u, u);
  }

  ctx.restore();
}

export const PixelConfettiOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<PixelParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const handleTrigger = (ev: Event) => {
      if (prefersReducedMotion()) return;
      const customEv = ev as CustomEvent<ConfettiEventDetail>;
      const variant = customEv.detail?.variant || 'celebration';
      const width = window.innerWidth;
      const height = window.innerHeight;
      const spawned = createBurstParticles(width, height, variant);
      particlesRef.current = [...particlesRef.current, ...spawned].slice(-260);
      setActive(true);
    };

    window.addEventListener(CONFETTI_EVENT, handleTrigger);
    return () => {
      window.removeEventListener(CONFETTI_EVENT, handleTrigger);
    };
  }, []);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };

    syncSize();
    window.addEventListener('resize', syncSize);

    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.667, 2.2);
      lastTime = now;

      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      const next: PixelParticle[] = [];
      for (const p of particlesRef.current) {
        p.age += dt;
        if (p.age >= p.maxAge || p.y > height + 40) continue;

        p.vx *= Math.pow(p.drag, dt);
        p.vy = p.vy * Math.pow(p.drag, dt) + p.gravity * dt;
        p.wobblePhase += p.wobbleSpeed * dt;

        p.x += (p.vx + Math.sin(p.wobblePhase) * 0.55) * dt;
        p.y += p.vy * dt;

        p.spinTick += dt;
        if (p.spinTick >= p.spinRate) {
          p.spinTick = 0;
          p.stepAngle = (p.stepAngle + 1) % 4;
        }

        const lifeRatio = p.age / p.maxAge;
        p.alpha = lifeRatio > 0.72 ? Math.max(0, 1 - (lifeRatio - 0.72) / 0.28) : 1;

        drawPixelParticle(ctx, p);
        next.push(p);
      }

      particlesRef.current = next;

      if (next.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setActive(false);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', syncSize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[255] block"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

export default PixelConfettiOverlay;
