import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const TEAM_SKINS: readonly (readonly [string, string])[] = [
  ['#4a3222', '#e8c39e'],
  ['#c89512', '#f0cfb0'],
  ['#1f2937', '#d29e74'],
  ['#7c2d12', '#f3d5b5'],
  ['#0f766e', '#c68b59'],
];

export const PIXEL_ICONS = {
  mail: 'M2 3h12v10H2V3zm1 2v6h10V5H3zm1 1h8v1L8 9 4 7V6z',
  lock: 'M5 7V5a3 3 0 0 1 6 0v2h1v6H4V7h1zm2-2v2h2V5a1 1 0 0 0-2 0zm1 4v2h1V9H8z',
  arrowRight: 'M3 7h7V4l4 4-4 4V9H3V7z',
  check: 'M3 8l3 3 7-7 1.5 1.5L6 14 1.5 9.5 3 8z',
} as const;

export function PixelSvg({
  d,
  size = 16,
  className = '',
  flip = false,
}: {
  d: string;
  size?: number;
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d={d} />
    </svg>
  );
}

export function PixelAvatar({
  hair = '#4a3222',
  skin = '#e8c39e',
  size = 36,
  className = '',
}: {
  hair?: string;
  skin?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`shrink-0 border-2 border-black shadow-[0_3px_0_rgba(0,0,0,0.45)] ${className}`}
    >
      <rect width="8" height="8" fill={skin} />
      <rect width="8" height="2" fill={hair} />
      <rect x="0" y="2" width="1" height="1" fill={hair} />
      <rect x="7" y="2" width="1" height="1" fill={hair} />
      <rect x="1" y="4" width="1" height="1" fill="#ffffff" />
      <rect x="2" y="4" width="1" height="1" fill="#1e3a8a" />
      <rect x="5" y="4" width="1" height="1" fill="#1e3a8a" />
      <rect x="6" y="4" width="1" height="1" fill="#ffffff" />
      <rect x="3" y="5" width="2" height="1" fill="#b47b56" />
      <rect x="2" y="6" width="4" height="1" fill="#6b3e26" />
    </svg>
  );
}

const svgDataUri = (body: string) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">${body}</svg>`
  )}")`;

const TEX_GRASS_TOP = svgDataUri(
  '<rect width="8" height="8" fill="#5da62d"/><rect x="0" y="0" width="2" height="2" fill="#74c33f"/><rect x="3" y="1" width="2" height="1" fill="#4b8923"/><rect x="5" y="2" width="2" height="2" fill="#74c33f"/><rect x="1" y="4" width="2" height="2" fill="#4b8923"/><rect x="4" y="5" width="3" height="2" fill="#68b636"/><rect x="2" y="6" width="1" height="2" fill="#4b8923"/>'
);

const TEX_GRASS_SIDE = svgDataUri(
  '<rect width="8" height="8" fill="#7c5334"/><rect width="8" height="2" fill="#5da62d"/><rect x="1" y="0" width="2" height="1" fill="#74c33f"/><rect x="5" y="0" width="2" height="1" fill="#74c33f"/><rect x="0" y="2" width="2" height="1" fill="#5da62d"/><rect x="3" y="2" width="1" height="1" fill="#5da62d"/><rect x="5" y="2" width="2" height="1" fill="#4b8923"/><rect x="1" y="4" width="2" height="1" fill="#5c3c24"/><rect x="5" y="5" width="2" height="1" fill="#5c3c24"/><rect x="2" y="6" width="2" height="1" fill="#946846"/><rect x="6" y="7" width="1" height="1" fill="#5c3c24"/>'
);

const TEX_DIRT_BOTTOM = svgDataUri(
  '<rect width="8" height="8" fill="#7c5334"/><rect x="1" y="1" width="2" height="1" fill="#5c3c24"/><rect x="5" y="2" width="2" height="2" fill="#946846"/><rect x="2" y="5" width="2" height="2" fill="#5c3c24"/><rect x="6" y="6" width="1" height="1" fill="#946846"/>'
);

const TEX_ORE_FACE = svgDataUri(
  '<rect width="8" height="8" fill="#6b7280"/><rect x="0" y="0" width="3" height="2" fill="#9ca3af"/><rect x="5" y="1" width="2" height="2" fill="#4b5563"/><rect x="1" y="3" width="2" height="2" fill="#22d3ee"/><rect x="2" y="3" width="1" height="1" fill="#a5f3fc"/><rect x="5" y="4" width="2" height="2" fill="#22d3ee"/><rect x="6" y="4" width="1" height="1" fill="#a5f3fc"/><rect x="2" y="6" width="2" height="1" fill="#38bdf8"/><rect x="6" y="7" width="1" height="1" fill="#4b5563"/>'
);

export function McCube({
  variant = 'grass',
  size = 46,
  reverse = false,
  className = '',
}: {
  variant?: 'grass' | 'ore';
  size?: number;
  reverse?: boolean;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const half = size / 2;
  const isGrass = variant === 'grass';
  const sideImg = isGrass ? TEX_GRASS_SIDE : TEX_ORE_FACE;
  const topImg = isGrass ? TEX_GRASS_TOP : TEX_ORE_FACE;
  const botImg = isGrass ? TEX_DIRT_BOTTOM : TEX_ORE_FACE;

  const baseFace: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    backgroundSize: '100% 100%',
    imageRendering: 'pixelated',
    border: '2px solid rgba(0, 0, 0, 0.72)',
    backfaceVisibility: 'visible',
  };

  return (
    <motion.div
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{
        width: size,
        height: size,
        perspective: size * 6,
      }}
      animate={prefersReduced ? undefined : { y: reverse ? [4, -6, 4] : [-6, 4, -6] }}
      transition={prefersReduced ? undefined : { duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <motion.div
        style={{
          width: size,
          height: size,
          position: 'relative',
          transformStyle: 'preserve-3d',
        }}
        initial={{ rotateX: -24, rotateY: reverse ? 35 : -35 }}
        animate={
          prefersReduced
            ? { rotateX: -24, rotateY: reverse ? 35 : -35 }
            : {
                rotateX: [-24, -18, -24],
                rotateY: reverse ? [35, -325] : [-35, 325],
              }
        }
        transition={
          prefersReduced
            ? undefined
            : {
                rotateY: { duration: 11, repeat: Infinity, ease: 'linear' },
                rotateX: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
              }
        }
      >
        <div style={{ ...baseFace, backgroundImage: sideImg, transform: `translateZ(${half}px)` }} />
        <div style={{ ...baseFace, backgroundImage: sideImg, filter: 'brightness(0.78)', transform: `rotateY(180deg) translateZ(${half}px)` }} />
        <div style={{ ...baseFace, backgroundImage: sideImg, filter: 'brightness(0.88)', transform: `rotateY(90deg) translateZ(${half}px)` }} />
        <div style={{ ...baseFace, backgroundImage: sideImg, filter: 'brightness(0.72)', transform: `rotateY(-90deg) translateZ(${half}px)` }} />
        <div style={{ ...baseFace, backgroundImage: topImg, filter: 'brightness(1.06)', transform: `rotateX(90deg) translateZ(${half}px)` }} />
        <div style={{ ...baseFace, backgroundImage: botImg, filter: 'brightness(0.65)', transform: `rotateX(-90deg) translateZ(${half}px)` }} />
      </motion.div>
    </motion.div>
  );
}
