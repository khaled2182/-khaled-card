import { CARD_PROFILE } from '../data/profile';

export interface SpeedOptimizationState {
  instantCacheEnabled: boolean;
  preloadAssetsEnabled: boolean;
  swRegistered: boolean;
  cachedAssetsCount: number;
  loadTimeMs: number | null;
  domReadyMs: number | null;
  imageDecodeMs: number | null;
  cacheHit: boolean;
}

const PREF_STORAGE_KEY = 'khaled_card_speed_prefs_v1';
const SNAPSHOT_STORAGE_KEY = 'khaled_card_snapshot_v1';
const CACHE_NAME = 'khaled-ecard-cache-v2';

export interface SpeedPrefs {
  instantCacheEnabled: boolean;
  preloadAssetsEnabled: boolean;
}

export function loadSpeedPrefs(): SpeedPrefs {
  try {
    const raw = localStorage.getItem(PREF_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SpeedPrefs>;
      return {
        instantCacheEnabled: parsed.instantCacheEnabled ?? true,
        preloadAssetsEnabled: parsed.preloadAssetsEnabled ?? true,
      };
    }
  } catch {
    // Storage unavailable
  }
  return {
    instantCacheEnabled: true,
    preloadAssetsEnabled: true,
  };
}

export function saveSpeedPrefs(prefs: SpeedPrefs): void {
  try {
    localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore quota errors
  }
}

export function saveInstantSnapshot(portraitSrc: string): void {
  try {
    localStorage.setItem(
      SNAPSHOT_STORAGE_KEY,
      JSON.stringify({
        fullName: CARD_PROFILE.fullName,
        phone: CARD_PROFILE.phoneRaw,
        email: CARD_PROFILE.email,
        instagramUrl: CARD_PROFILE.instagramUrl,
        portraitSrc,
        updatedAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage errors
  }
}

export async function registerSpeedServiceWorker(): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }
  try {
    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    reg.update().catch(() => undefined);
    return true;
  } catch {
    return false;
  }
}

export async function warmAssetCache(portraitUrl: string): Promise<number> {
  let count = 0;

  if (typeof document !== 'undefined') {
    const existing = document.querySelector(`link[rel="preload"][href="${portraitUrl}"]`);
    if (!existing && portraitUrl.startsWith('/')) {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = portraitUrl;
      document.head.appendChild(link);
    }
  }

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      await caches.delete('khaled-ecard-cache-v1').catch(() => undefined);
      const cache = await caches.open(CACHE_NAME);
      const targets: string[] = [];
      if (portraitUrl.startsWith('/')) {
        targets.push(portraitUrl);
      }
      await Promise.all(
        targets.map((url) =>
          cache.add(url).catch(() => undefined)
        )
      );
      const keys = await cache.keys();
      count = keys.length;
    } catch {
      count = 0;
    }
  }

  return count;
}

export async function clearAssetCache(): Promise<void> {
  try {
    localStorage.removeItem(SNAPSHOT_STORAGE_KEY);
  } catch {
    // Ignore
  }
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      await caches.delete(CACHE_NAME);
    } catch {
      // Ignore
    }
  }
}

export async function getCachedAssetCount(): Promise<number> {
  if (typeof window === 'undefined' || !('caches' in window)) return 0;
  try {
    const hasCache = await caches.has(CACHE_NAME);
    if (!hasCache) return 0;
    const cache = await caches.open(CACHE_NAME);
    const keys = await cache.keys();
    return keys.length;
  } catch {
    return 0;
  }
}

export function measureNavigationTiming(): {
  loadTimeMs: number | null;
  domReadyMs: number | null;
  cacheHit: boolean;
} {
  if (typeof performance === 'undefined') {
    return { loadTimeMs: null, domReadyMs: null, cacheHit: false };
  }

  const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (navEntries.length > 0) {
    const nav = navEntries[0];
    const domReady = nav.domInteractive > 0 ? Math.round(nav.domInteractive) : Math.round(performance.now());
    const loadTotal = nav.loadEventEnd > 0 ? Math.round(nav.loadEventEnd) : domReady;
    const cacheHit = nav.transferSize === 0 && nav.decodedBodySize > 0;
    return {
      loadTimeMs: Math.max(1, loadTotal),
      domReadyMs: Math.max(1, domReady),
      cacheHit,
    };
  }

  const fallback = Math.max(1, Math.round(performance.now()));
  return {
    loadTimeMs: fallback,
    domReadyMs: fallback,
    cacheHit: false,
  };
}

export async function decodeImageFast(src: string): Promise<number | null> {
  if (typeof Image === 'undefined' || typeof performance === 'undefined') return null;
  const start = performance.now();
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    await img.decode();
    return Math.max(1, Math.round(performance.now() - start));
  } catch {
    return null;
  }
}
