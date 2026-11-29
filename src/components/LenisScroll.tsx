import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';

let activeLenis: Lenis | null = null;

export function getLenisInstance(): Lenis | null {
  return activeLenis;
}

export function LenisWrapper({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const lenis = new Lenis({
      lerp: 0.08,
      wheelMultiplier: 0.8,
      touchMultiplier: 1.2,
      smoothWheel: true,
    });
    activeLenis = lenis;
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, []);

  return <>{children}</>;
}

export function ScrollToTop() {
  const { pathname, state } = useLocation();
  const prevPath = useRef(pathname);

  useEffect(() => {
    const changed = prevPath.current !== pathname;
    prevPath.current = pathname;
    const navState = state as { scrollTo?: string } | null;
    if (!changed || navState?.scrollTo) return;

    const reset = () => {
      if (activeLenis) {
        activeLenis.resize();
        activeLenis.scrollTo(0, { immediate: true, force: true });
      }
      window.scrollTo(0, 0);
    };

    reset();
    const rafId = requestAnimationFrame(reset);
    return () => cancelAnimationFrame(rafId);
  }, [pathname, state]);

  return null;
}
