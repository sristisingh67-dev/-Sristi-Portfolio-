"use client";

import { useEffect, useState } from "react";

export interface UseAssetLoaderOptions {
  /** Essential initial image URLs to preload (do not pass large videos or non-critical media). */
  essentialImages?: string[];
  /** Maximum time in ms before forcing completion so visitors are never trapped. */
  maxWaitMs?: number;
  /** Per-asset timeout in ms in case a request hangs. */
  perAssetTimeoutMs?: number;
}

export interface AssetLoaderState {
  loadedCount: number;
  totalCount: number;
  /** Normalized 0..100 readiness based on tracked essential assets. */
  assetProgress: number;
  isAssetsReady: boolean;
  usedFallback: boolean;
}

const DEFAULT_ESSENTIAL_IMAGES = [
  "/assets/hero/hero-portrait.jpg",
  "/assets/laptop/laptop-in-hand.jpg",
  "/assets/laptop/laptop-floating.jpg",
];

/**
 * Tracks essential initial website readiness (fonts + critical hero/transition stills)
 * with graceful error and timeout fallbacks so visitors are never trapped in the preloader.
 */
export function useAssetLoader(options: UseAssetLoaderOptions = {}): AssetLoaderState {
  const {
    essentialImages = DEFAULT_ESSENTIAL_IMAGES,
    maxWaitMs = 4500,
    perAssetTimeoutMs = 2500,
  } = options;

  // +1 for document.fonts.ready
  const totalCount = essentialImages.length + 1;

  const [state, setState] = useState<AssetLoaderState>({
    loadedCount: 0,
    totalCount,
    assetProgress: 0,
    isAssetsReady: false,
    usedFallback: false,
  });

  useEffect(() => {
    let isCancelled = false;
    const settled = new Set<string>();
    const cleanups: Array<() => void> = [];

    let loaded = 0;
    const markSettled = (key: string, success: boolean) => {
      if (isCancelled || settled.has(key)) return;
      settled.add(key);
      if (success) loaded++;
      setState({
        loadedCount: loaded,
        totalCount,
        assetProgress: Math.round(loaded / totalCount * 100),
        isAssetsReady: loaded === totalCount,
        usedFallback: settled.size === totalCount && loaded < totalCount,
      });
    };

    // 1. Track webfont readiness
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready
        .then(() => markSettled("fonts", true))
        .catch(() => markSettled("fonts", false));
    } else {
      markSettled("fonts", true);
    }

    // 2. Track essential initial images (never blocks on 404 or slow networks)
    essentialImages.forEach((src, index) => {
      const key = `img-${index}-${src}`;
      const img = new window.Image();

      const assetTimer = window.setTimeout(() => {
        markSettled(key, false);
      }, perAssetTimeoutMs);

      const finish = (success: boolean) => {
        window.clearTimeout(assetTimer);
        markSettled(key, success);
      };

      img.onload = () => {
        if (img.decode) img.decode().then(() => finish(true), () => finish(false));
        else finish(img.naturalWidth > 0);
      };
      img.onerror = () => finish(false);
      img.src = src;

      cleanups.push(() => {
        window.clearTimeout(assetTimer);
        img.onload = null;
        img.onerror = null;
      });
    });

    // 3. Global safety fallback timeout
    const safetyTimer = window.setTimeout(() => {
      if (isCancelled || settled.size === totalCount) return;
      isCancelled = true;
      setState(previous => ({ ...previous, usedFallback: true }));
    }, maxWaitMs);

    return () => {
      isCancelled = true;
      window.clearTimeout(safetyTimer);
      cleanups.forEach((fn) => fn());
    };
  }, [essentialImages, maxWaitMs, perAssetTimeoutMs, totalCount]);

  return state;
}
