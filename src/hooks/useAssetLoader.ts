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

    const markSettled = (key: string) => {
      if (isCancelled || settled.has(key)) return;
      settled.add(key);

      const nextCount = settled.size;
      const nextProgress = Math.round((nextCount / totalCount) * 100);
      const ready = nextCount >= totalCount;

      setState((prev) => ({
        loadedCount: nextCount,
        totalCount,
        assetProgress: Math.max(prev.assetProgress, nextProgress),
        isAssetsReady: prev.isAssetsReady || ready,
        usedFallback: prev.usedFallback,
      }));
    };

    // 1. Track webfont readiness
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready
        .then(() => markSettled("fonts"))
        .catch(() => markSettled("fonts"));
    } else {
      markSettled("fonts");
    }

    // 2. Track essential initial images (never blocks on 404 or slow networks)
    essentialImages.forEach((src, index) => {
      const key = `img-${index}-${src}`;
      const img = new window.Image();

      const assetTimer = window.setTimeout(() => {
        markSettled(key);
      }, perAssetTimeoutMs);

      const finish = () => {
        window.clearTimeout(assetTimer);
        markSettled(key);
      };

      img.onload = finish;
      img.onerror = finish;
      img.src = src;

      cleanups.push(() => {
        window.clearTimeout(assetTimer);
        img.onload = null;
        img.onerror = null;
      });
    });

    // 3. Global safety fallback timeout
    const safetyTimer = window.setTimeout(() => {
      if (isCancelled) return;
      setState({
        loadedCount: totalCount,
        totalCount,
        assetProgress: 100,
        isAssetsReady: true,
        usedFallback: settled.size < totalCount,
      });
    }, maxWaitMs);

    return () => {
      isCancelled = true;
      window.clearTimeout(safetyTimer);
      cleanups.forEach((fn) => fn());
    };
  }, [essentialImages, maxWaitMs, perAssetTimeoutMs, totalCount]);

  return state;
}
