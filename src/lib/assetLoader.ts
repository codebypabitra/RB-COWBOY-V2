import type React from 'react';
import { ASSETS, WORLD_ASSET_MAP } from './assets';
import { HERO_FRAMES } from './frames';

const IMAGE_CACHE = new Map<string, HTMLImageElement>();
const IN_FLIGHT = new Map<string, Promise<HTMLImageElement | null>>();
const MEDIA_WARMED = new Set<string>();

let bgWarmupStarted = false;
let swRegistered = false;

function isImageAssetUrl(url: string): boolean {
  return /\.(webp|png|jpe?g|gif|svg)(\?.*)?$/i.test(url) || url.startsWith('data:image/');
}

function uniqueUrls(urls: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const url of urls) {
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

export function getCachedImage(url: string): HTMLImageElement | undefined {
  const cached = IMAGE_CACHE.get(url);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return cached;
  }
  return undefined;
}

function loadImageOnce(url: string, timeoutMs: number): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    let settled = false;

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      if (ok && img.naturalWidth > 0) {
        IMAGE_CACHE.set(url, img);
        resolve(img);
      } else {
        resolve(null);
      }
    };

    const timer = window.setTimeout(() => finish(false), timeoutMs);

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(
          () => finish(true),
          () => finish(true)
        );
      } else {
        finish(true);
      }
    };

    img.onerror = () => finish(false);
    img.src = url;
  });
}

export function loadImageWithRetry(
  url: string,
  options: { maxRetries?: number; timeoutMs?: number } = {}
): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);

  const cached = getCachedImage(url);
  if (cached) return Promise.resolve(cached);

  const pending = IN_FLIGHT.get(url);
  if (pending) return pending;

  const maxRetries = options.maxRetries ?? 3;
  const timeoutMs = options.timeoutMs ?? 15000;

  const task = (async () => {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const targetUrl =
        attempt === 0 ? url : `${url}${url.includes('?') ? '&' : '?'}asset_retry=${attempt}`;
      const result = await loadImageOnce(targetUrl, timeoutMs);
      if (result) {
        IMAGE_CACHE.set(url, result);
        return result;
      }
      if (attempt < maxRetries) {
        const delay = 450 * Math.pow(2, attempt);
        await new Promise((r) => window.setTimeout(r, delay));
      }
    }
    return null;
  })().finally(() => {
    IN_FLIGHT.delete(url);
  });

  IN_FLIGHT.set(url, task);
  return task;
}

export async function preloadAssetPool(
  urls: readonly string[],
  options: {
    concurrency?: number;
    maxRetries?: number;
    timeoutMs?: number;
    onProgress?: (completed: number, total: number) => void;
  } = {}
): Promise<void> {
  const list = uniqueUrls(urls);
  const total = list.length;
  if (total === 0) {
    options.onProgress?.(1, 1);
    return;
  }

  const concurrency = Math.max(1, options.concurrency ?? 6);
  let cursor = 0;
  let completed = 0;

  const worker = async () => {
    while (cursor < total) {
      const idx = cursor++;
      const url = list[idx];
      await loadImageWithRetry(url, {
        maxRetries: options.maxRetries ?? 2,
        timeoutMs: options.timeoutMs ?? 15000,
      });
      completed += 1;
      options.onProgress?.(completed, total);
    }
  };

  await Promise.all(Array.from({ length: Math.min(concurrency, total) }, () => worker()));
}

export function getCriticalImageUrls(): string[] {
  const coreAssets = Object.values(ASSETS).filter(isImageAssetUrl);
  const worldAssets = Object.values(WORLD_ASSET_MAP).filter(isImageAssetUrl);
  const heroLeadFrames = HERO_FRAMES.slice(0, 28);
  const heroKeyframes = HERO_FRAMES.filter((_, idx) => idx >= 28 && idx % 10 === 0);

  return uniqueUrls([...coreAssets, ...worldAssets, ...heroLeadFrames, ...heroKeyframes]);
}

export function getAllBackgroundUrls(): string[] {
  const criticalSet = new Set(getCriticalImageUrls());
  const remainingHeroFrames = HERO_FRAMES.filter((u) => !criticalSet.has(u));
  const coreAndWorld = uniqueUrls([
    ...Object.values(ASSETS).filter(isImageAssetUrl),
    ...Object.values(WORLD_ASSET_MAP).filter(isImageAssetUrl),
  ]);
  return uniqueUrls([...remainingHeroFrames, ...coreAndWorld]);
}

async function warmMediaUrl(url: string): Promise<void> {
  if (!url || MEDIA_WARMED.has(url)) return;
  try {
    const res = await fetch(url, { cache: 'force-cache' });
    if (res.ok) {
      MEDIA_WARMED.add(url);
    }
  } catch {
    // Silent best-effort background warmup
  }
}

export function registerAssetServiceWorker(): void {
  if (swRegistered || typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  swRegistered = true;
  navigator.serviceWorker.register('/sw-assets.js').catch(() => {
    swRegistered = false;
  });
}

export function startBackgroundAssetWarmup(): void {
  if (typeof window === 'undefined' || bgWarmupStarted) return;
  bgWarmupStarted = true;
  registerAssetServiceWorker();

  const runQueue = async () => {
    const urls = getAllBackgroundUrls();
    await preloadAssetPool(urls, {
      concurrency: 4,
      maxRetries: 3,
      timeoutMs: 20000,
    });
    await Promise.all([
      warmMediaUrl(ASSETS.endermanTeleportWebm),
      warmMediaUrl(ASSETS.endermanTeleportMp3),
    ]);
  };

  const schedule = () => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof win.requestIdleCallback === 'function') {
      win.requestIdleCallback(
        () => {
          void runQueue();
        },
        { timeout: 1200 }
      );
    } else {
      globalThis.setTimeout(() => {
        void runQueue();
      }, 250);
    }
  };

  schedule();

  // Re-attempt any assets that failed while offline once connectivity returns
  window.addEventListener('online', () => {
    void preloadAssetPool([...getCriticalImageUrls(), ...getAllBackgroundUrls()], {
      concurrency: 4,
      maxRetries: 2,
      timeoutMs: 20000,
    });
  });
}

/**
 * Drop-in onError handler for <img> tags so transient slow-network failures
 * retry automatically before showing any fallback placeholder.
 */
export function handleImgErrorRetry(
  event: React.SyntheticEvent<HTMLImageElement>,
  maxRetries = 3,
  onPermanentFailure?: () => void
): void {
  const img = event.currentTarget;
  const baseSrc = img.dataset.baseSrc || img.getAttribute('src') || '';
  if (!baseSrc) {
    onPermanentFailure?.();
    return;
  }
  img.dataset.baseSrc = baseSrc;
  const attempt = Number(img.dataset.retryAttempt || '0') + 1;
  if (attempt > maxRetries) {
    onPermanentFailure?.();
    return;
  }
  img.dataset.retryAttempt = String(attempt);
  const delay = 600 * Math.pow(2, attempt - 1);
  window.setTimeout(() => {
    if (!img.isConnected) return;
    const sep = baseSrc.includes('?') ? '&' : '?';
    img.src = `${baseSrc}${sep}retry=${attempt}`;
  }, delay);
}
