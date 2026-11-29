export const HERO_FRAMES: readonly string[] = Array.from(
  { length: 190 },
  (_, index) => `/assets/hero-frames/frame_${String(index + 1).padStart(4, '0')}.png`
);
