import React, { useEffect, useState } from 'react';
import {
  getCriticalImageUrls,
  preloadAssetPool,
  registerAssetServiceWorker,
  startBackgroundAssetWarmup,
} from '../lib/assetLoader';

function waitPageLoad(): Promise<void> {
  return new Promise((resolve) => {
    if (document.readyState === 'complete') {
      resolve();
      return;
    }
    window.addEventListener('load', () => resolve(), { once: true });
  });
}

function waitFonts(): Promise<void> {
  return (document.fonts?.ready ?? Promise.resolve()).then(() => undefined);
}

function withTimeout(promise: Promise<void>, ms: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(), ms);
    promise.then(
      () => {
        clearTimeout(timer);
        resolve();
      },
      () => {
        clearTimeout(timer);
        resolve();
      }
    );
  });
}

interface PreloaderScreenProps {
  text?: string;
  progress: number;
  onEnd?: () => void;
}

function PreloaderScreen({ text = 'ROBOMANIA 2K27', progress, onEnd }: PreloaderScreenProps) {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const clamped = Math.min(100, Math.max(0, progress));

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (clamped < 100) return;
    const t1 = setTimeout(() => setFading(true), 280);
    const t2 = setTimeout(() => {
      onEnd?.();
    }, 680);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [clamped >= 100, onEnd]);

  return (
    <div
      role="progressbar"
      aria-label="Loading assets"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#EF323D',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Press Start 2P', monospace",
        color: '#fff',
        transition: 'opacity 400ms ease-in-out',
        opacity: visible && !fading ? 1 : 0,
        pointerEvents: fading ? 'none' : 'auto',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'clamp(24px, 5vw, 48px)',
          padding: '0 24px',
          maxWidth: '100%',
          boxSizing: 'border-box',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontWeight: 400,
            fontSize: 'clamp(20px, 6vw, 56px)',
            letterSpacing: '0.04em',
            lineHeight: 1.2,
            textAlign: 'center',
            color: '#fff',
          }}
        >
          {text}
        </h1>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'clamp(10px, 2vw, 20px)',
            width: 'min(88vw, 640px)',
          }}
        >
          <div
            style={{
              flex: 1,
              minWidth: 0,
              border: '4px solid #fff',
              padding: 3,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                height: 'clamp(12px, 2vw, 18px)',
                background: '#fff',
                width: `${clamped}%`,
              }}
            />
          </div>
          <span
            style={{
              minWidth: '4.2em',
              textAlign: 'right',
              fontSize: 'clamp(10px, 2.6vw, 18px)',
              fontVariantNumeric: 'tabular-nums',
              color: '#fff',
            }}
          >
            {Math.round(clamped)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export function PreloaderWrapper({
  children,
  minDuration = 850,
}: {
  children: React.ReactNode;
  minDuration?: number;
}) {
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;
    let docReadyProgress = 0;
    let assetProgress = 0;
    let forceFinish = false;
    let current = 0;
    const start = performance.now();
    let last = start;

    registerAssetServiceWorker();

    const criticalUrls = getCriticalImageUrls();

    // Wait on document load + fonts (15% weight) and all critical image assets (85% weight)
    Promise.all([withTimeout(waitPageLoad(), 8000), withTimeout(waitFonts(), 5000)]).then(() => {
      docReadyProgress = 1;
    });

    const assetTask = withTimeout(
      preloadAssetPool(criticalUrls, {
        concurrency: 8,
        maxRetries: 2,
        timeoutMs: 12000,
        onProgress: (completed, total) => {
          assetProgress = total > 0 ? completed / total : 1;
        },
      }),
      18000
    ).then(() => {
      assetProgress = 1;
      startBackgroundAssetWarmup();
    });

    // Hard safety cap so ultra-slow connections still enter the site while finishing warmup in bg
    const safetyTimer = window.setTimeout(() => {
      forceFinish = true;
      startBackgroundAssetWarmup();
    }, 18500);

    void assetTask;

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = (now - last) / 1000;
      last = now;
      const elapsed = now - start;
      const timeCap = Math.min(1, elapsed / minDuration);
      const rawTarget = forceFinish ? 1 : docReadyProgress * 0.15 + assetProgress * 0.85;
      const goal = Math.min(rawTarget, timeCap);
      current += (goal - current) * (1 - Math.exp(-dt * 7));
      if (goal >= 1 && current > 0.992) current = 1;
      setProgress(current * 100);
      if (current < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      cancelAnimationFrame(rafId);
    };
  }, [minDuration]);

  return (
    <>
      {children}
      {!done && <PreloaderScreen progress={progress} onEnd={() => setDone(true)} />}
    </>
  );
}
