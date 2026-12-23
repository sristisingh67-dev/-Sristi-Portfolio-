"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  drawImageCover,
  type ImagePoint,
} from "@/lib/image-geometry";

export type CinematicPhase =
  | "HERO"
  | "TRANSITION_FORWARD"
  | "LAPTOP"
  | "TRANSITION_REVERSE";
export type DiveDirection = "forward" | "reverse";

export interface CinematicStageProps {
  stageRef: React.RefObject<HTMLElement | null>;
  heroImageRef: React.RefObject<HTMLImageElement | null>;
  requestRef: React.MutableRefObject<((direction: DiveDirection) => void) | null>;
  enabled: boolean;
  onUnavailable: () => void;
}

const FRAME_COUNT = 96;
const FRAME_DURATION = 1.85;
const FRAME_BASE = "/assets/videos/dive-frames/frame-";
const VIDEO_SRC = "/assets/videos/dive.mp4";
const LAPTOP_SRC = "/assets/laptop/laptop-only.png";

type FrameImage = HTMLImageElement | undefined;

interface MediaSet {
  frames: FrameImage[] | null;
  video: HTMLVideoElement | null;
  laptop: HTMLImageElement | null;
  heroFallback: HTMLImageElement | null;
}

function parseObjectPosition(value: string): ImagePoint {
  const [rawX = "50%", rawY = "50%"] = value.trim().split(/\s+/);
  const parse = (part: string, fallback: number) => {
    if (part === "left" || part === "top") return 0;
    if (part === "right" || part === "bottom") return 1;
    if (part === "center") return 0.5;
    const percent = Number.parseFloat(part);
    return part.endsWith("%") && Number.isFinite(percent) ? percent / 100 : fallback;
  };
  return { x: parse(rawX, 0.5), y: parse(rawY, 0.5) };
}

interface AssetManifest {
  frameSequence: boolean;
  video: boolean;
  laptop: boolean;
}

async function loadAssetManifest(): Promise<AssetManifest> {
  try {
    const response = await fetch("/api/cinematic-assets", { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to inspect cinematic media");
    return await response.json() as AssetManifest;
  } catch {
    return { frameSequence: false, video: false, laptop: false };
  }
}

function loadImage(src: string, highPriority = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    if (highPriority) image.fetchPriority = "high";
    const timeout = window.setTimeout(() => reject(new Error(`Timed out loading ${src}`)), 12000);
    image.onload = () => {
      window.clearTimeout(timeout);
      resolve(image);
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error(`Unable to load ${src}`));
    };
    image.src = src;
  });
}

function loadVideo(src: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    const timeout = window.setTimeout(() => reject(new Error("Timed out loading dive video")), 15000);
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    video.onloadeddata = () => {
      window.clearTimeout(timeout);
      resolve(video);
    };
    video.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error("Unable to load dive video"));
    };
    video.src = src;
    video.load();
  });
}

export function CinematicStage({
  stageRef,
  heroImageRef,
  requestRef,
  enabled,
  onUnavailable,
}: CinematicStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasLayerRef = useRef<HTMLDivElement>(null);
  const laptopLayerRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<MediaSet>({ frames: null, video: null, laptop: null, heroFallback: null });
  const phaseRef = useRef<CinematicPhase>("HERO");
  const currentProgressRef = useRef(0);
  const transitionRef = useRef<gsap.core.Timeline | null>(null);
  const completionTweensRef = useRef<gsap.core.Tween[]>([]);
  const completionFrameRef = useRef<number | null>(null);
  const gestureTimerRef = useRef<number | null>(null);
  const gestureConsumedRef = useRef(false);
  const videoSeekAtRef = useRef(0);
  const lockSnapshotRef = useRef<{ html: string; body: string } | null>(null);
  const paintRef = useRef<((progress: number, laptop?: boolean) => void) | null>(null);
  const [phase, setPhase] = useState<CinematicPhase>("HERO");
  const [isReady, setIsReady] = useState(false);
  const [hasLaptopImage, setHasLaptopImage] = useState(false);
  const [showCanvas, setShowCanvas] = useState(false);
  const [showLaptopImage, setShowLaptopImage] = useState(false);

  const setCurrentPhase = useCallback((next: CinematicPhase) => {
    phaseRef.current = next;
    setPhase(next);
    if (stageRef.current) stageRef.current.dataset.cinematicPhase = next;
  }, [stageRef]);

  const lockPage = useCallback((lock: boolean) => {
    if (lock) {
      if (lockSnapshotRef.current) return;
      lockSnapshotRef.current = {
        html: document.documentElement.style.overflow,
        body: document.body.style.overflow,
      };
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      return;
    }
    const previous = lockSnapshotRef.current;
    if (!previous) return;
    document.documentElement.style.overflow = previous.html;
    document.body.style.overflow = previous.body;
    lockSnapshotRef.current = null;
  }, []);

  const drawProgress = useCallback((progress: number, useLaptop = false) => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const heroImage = heroImageRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !stage || !context || !heroImage) return;

    const bounds = stage.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.max(1, Math.round(bounds.width * ratio));
    const pixelHeight = Math.max(1, Math.round(bounds.height * ratio));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      canvas.style.width = `${bounds.width}px`;
      canvas.style.height = `${bounds.height}px`;
    }

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.fillStyle = "#242326";
    context.fillRect(0, 0, bounds.width, bounds.height);
    const mobileContain = bounds.width < 768 && bounds.height > bounds.width;
    const fit = mobileContain ? "contain" : "cover";

    const media = sequenceRef.current;
    if (useLaptop && media.laptop) {
      drawImageCover(
        context,
        media.laptop,
        { width: media.laptop.naturalWidth, height: media.laptop.naturalHeight },
        { width: bounds.width, height: bounds.height },
        { x: 0.5, y: 0.5 },
        fit
      );
      return;
    }

    if (media.frames) {
      const targetIndex = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(progress * (FRAME_COUNT - 1))));
      let frame = media.frames[targetIndex];
      if (!frame) {
        for (let distance = 1; distance < FRAME_COUNT && !frame; distance += 1) {
          frame = media.frames[targetIndex - distance] ?? media.frames[targetIndex + distance];
        }
      }
      if (frame?.complete && frame.naturalWidth) {
        drawImageCover(
          context,
          frame,
          { width: frame.naturalWidth, height: frame.naturalHeight },
          { width: bounds.width, height: bounds.height },
          parseObjectPosition(getComputedStyle(heroImage).objectPosition),
          fit
        );
      }
      return;
    }

    const video = media.video;
    if (video?.videoWidth && video.videoHeight && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      drawImageCover(
        context,
        video,
        { width: video.videoWidth, height: video.videoHeight },
        { width: bounds.width, height: bounds.height },
        parseObjectPosition(getComputedStyle(heroImage).objectPosition),
        fit
      );
      return;
    }

    // Installed media is currently absent: create a continuous camera move from the original photograph.
    // This is a genuine source-image crop (not a generated/placeholder laptop asset).
    const fallback = media.heroFallback ?? heroImage;
    const sourceWidth = fallback.naturalWidth || 1670;
    const sourceHeight = fallback.naturalHeight || 942;
    const objectPosition = parseObjectPosition(getComputedStyle(heroImage).objectPosition);
    const coverScale = Math.max(bounds.width / sourceWidth, bounds.height / sourceHeight);
    const startWidth = bounds.width / coverScale;
    const startHeight = bounds.height / coverScale;
    const startX = (sourceWidth - startWidth) * objectPosition.x;
    const startY = (sourceHeight - startHeight) * objectPosition.y;

    // Keep the crop at the stage aspect while moving into the laptop and supporting hand.
    const targetAspect = bounds.width / bounds.height;
    const targetHeight = targetAspect < 1
      ? Math.min(sourceHeight * 0.82, sourceWidth / targetAspect)
      : Math.min(sourceHeight * 0.42, sourceWidth / targetAspect);
    const targetWidth = Math.min(sourceWidth, targetHeight * targetAspect);
    const targetCenterX = sourceWidth * 0.72;
    const targetCenterY = sourceHeight * 0.68;
    const targetX = Math.max(0, Math.min(sourceWidth - targetWidth, targetCenterX - targetWidth / 2));
    const targetY = Math.max(0, Math.min(sourceHeight - targetHeight, targetCenterY - targetHeight / 2));
    const easedProgress = Math.max(0, Math.min(1, progress));
    const sourceX = startX + (targetX - startX) * easedProgress;
    const sourceY = startY + (targetY - startY) * easedProgress;
    const cropWidth = startWidth + (targetWidth - startWidth) * easedProgress;
    const cropHeight = startHeight + (targetHeight - startHeight) * easedProgress;
    context.drawImage(
      fallback,
      sourceX,
      sourceY,
      cropWidth,
      cropHeight,
      0,
      0,
      bounds.width,
      bounds.height
    );
    if (easedProgress < 0.015) {
      context.fillStyle = "rgba(8, 8, 9, 0.16)";
      context.fillRect(0, 0, bounds.width, bounds.height);
    }
  }, [heroImageRef, stageRef]);

  const seekAndPaint = useCallback((progress: number) => {
    currentProgressRef.current = progress;
    const video = sequenceRef.current.video;
    if (!video || sequenceRef.current.frames) {
      paintRef.current?.(progress);
      return;
    }

    const now = performance.now();
    if (video.seeking || now - videoSeekAtRef.current < 34) return;
    videoSeekAtRef.current = now;
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const targetTime = Math.max(0, Math.min(duration, progress * duration));
    if (Math.abs(video.currentTime - targetTime) < 0.025) {
      paintRef.current?.(progress);
    } else {
      video.currentTime = targetTime;
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let activeVideo: HTMLVideoElement | null = null;
    const media = sequenceRef.current;
    const heroImage = heroImageRef.current;
    media.heroFallback = heroImage;
    if (heroImage?.complete && heroImage.naturalWidth) setIsReady(true);

    const loadAssets = async () => {
      const manifest = await loadAssetManifest();
      if (cancelled) return;
      if (manifest.laptop) {
        try {
          const laptop = await loadImage(LAPTOP_SRC, true);
          if (!cancelled) {
            media.laptop = laptop;
            setHasLaptopImage(true);
          }
        } catch {
          // Keep the final video frame as the laptop-stage fallback.
        }
      }

      if (manifest.frameSequence) {
        try {
          const [first, last] = await Promise.all([
            loadImage(`${FRAME_BASE}0001.webp`, true),
            loadImage(`${FRAME_BASE}${String(FRAME_COUNT).padStart(4, "0")}.webp`, true),
          ]);
          if (cancelled) return;

          const frames: FrameImage[] = new Array(FRAME_COUNT);
          frames[0] = first;
          frames[FRAME_COUNT - 1] = last;
          media.frames = frames;
          setIsReady(true);
          paintRef.current?.(0);

          // Progressive batches avoid blocking transition start on every frame.
          for (let start = 1; start < FRAME_COUNT - 1; start += 8) {
            const batch = Array.from(
              { length: Math.min(8, FRAME_COUNT - 1 - start) },
              (_, offset) => start + offset
            );
            const loaded = await Promise.all(batch.map(async (index) => {
              const path = `${FRAME_BASE}${String(index + 1).padStart(4, "0")}.webp`;
              try {
                return [index, await loadImage(path)] as const;
              } catch {
                return [index, undefined] as const;
              }
            }));
            if (cancelled) return;
            loaded.forEach(([index, frame]) => { frames[index] = frame; });
            paintRef.current?.(currentProgressRef.current);
          }
          return;
        } catch {
          media.frames = null;
        }
      }

      // FFmpeg is not required by the client: if no pre-extracted frames exist, use the MP4 directly.
      if (manifest.video) {
        try {
          activeVideo = await loadVideo(VIDEO_SRC);
          if (cancelled) {
            activeVideo.pause();
            activeVideo.removeAttribute("src");
            activeVideo.load();
            return;
          }
          media.video = activeVideo;
          activeVideo.onseeked = () => paintRef.current?.(currentProgressRef.current);
          setIsReady(true);
          paintRef.current?.(0);
          return;
        } catch {
          // The hero remains usable if the MP4 is corrupt or unsupported.
        }
      }

      if (!cancelled) {
        // Use the source hero image as a functional, reversible camera-zoom fallback.
        media.heroFallback = heroImageRef.current;
        setIsReady(Boolean(media.heroFallback?.naturalWidth));
      }
    };

    void loadAssets();
    return () => {
      cancelled = true;
      activeVideo?.pause();
      if (activeVideo) {
        activeVideo.onseeked = null;
        activeVideo.removeAttribute("src");
        activeVideo.load();
      }
      media.frames = null;
      media.video = null;
      media.laptop = null;
      media.heroFallback = null;
    };
  }, [enabled, heroImageRef]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    paintRef.current = (progress: number, laptop = phaseRef.current === "LAPTOP") => {
      drawProgress(progress, laptop);
    };
    const onResize = () => {
      if (phaseRef.current !== "HERO") paintRef.current?.(currentProgressRef.current);
    };
    const observer = new ResizeObserver(onResize);
    observer.observe(stage);
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      paintRef.current = null;
    };
  }, [drawProgress, stageRef]);

  const getHeroFadeTargets = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return [];
    return Array.from(stage.querySelectorAll<HTMLElement>(
      ".hero-split-wordmark, header[aria-label='Primary navigation'], .hero-role-position, .hero-intro-position, .hero-card-assembly, #scroll-into-work"
    ));
  }, [stageRef]);

  const requestTransition = useCallback((direction: DiveDirection) => {
    const current = phaseRef.current;
    const valid = (direction === "forward" && current === "HERO") ||
      (direction === "reverse" && current === "LAPTOP");
    if (!valid) return;
    if (!isReady) {
      onUnavailable();
      return;
    }

    transitionRef.current?.kill();
    completionTweensRef.current.forEach((tween) => tween.kill());
    completionTweensRef.current = [];
    if (completionFrameRef.current !== null) {
      cancelAnimationFrame(completionFrameRef.current);
      completionFrameRef.current = null;
    }
    const forward = direction === "forward";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    const canvasLayer = canvasLayerRef.current;
    const laptopLayer = laptopLayerRef.current;
    if (!canvas || !canvasLayer) return;

    const targets = getHeroFadeTargets();
    const proxy = { progress: forward ? 0 : 1 };
    const duration = reduceMotion ? 0.28 : FRAME_DURATION;
    const fadeDuration = reduceMotion ? 0.2 : 0.4;

    setCurrentPhase(forward ? "TRANSITION_FORWARD" : "TRANSITION_REVERSE");
    lockPage(true);
    setShowCanvas(true);
    setShowLaptopImage(!forward && hasLaptopImage);
    gsap.set(canvasLayer, { opacity: forward || hasLaptopImage ? 0 : 1 });
    if (laptopLayer) {
      gsap.set(laptopLayer, { opacity: !forward && hasLaptopImage ? 1 : 0 });
    }
    if (forward) {
      seekAndPaint(0);
    } else {
      seekAndPaint(1);
    }

    const timeline = gsap.timeline({
      onComplete: () => {
        if (forward) {
          setCurrentPhase("LAPTOP");
          if (hasLaptopImage && laptopLayer && canvasLayer) {
            setShowLaptopImage(true);
            completionFrameRef.current = requestAnimationFrame(() => {
              completionTweensRef.current = [
                gsap.to(laptopLayer, { opacity: 1, duration: 0.32, ease: "power2.out" }),
                gsap.to(canvasLayer, { opacity: 0, duration: 0.32, ease: "power2.out" }),
              ];
            });
          } else {
            seekAndPaint(1);
          }
          // Keep the page locked at the final cinematic laptop stage.
          return;
        }

        setShowLaptopImage(false);
        completionTweensRef.current = [gsap.to(canvasLayer, {
          opacity: 0,
          duration: fadeDuration,
          ease: "power2.out",
          onComplete: () => {
            setShowCanvas(false);
            completionTweensRef.current = [gsap.to(targets, {
              opacity: 1,
              duration: reduceMotion ? 0.2 : 0.38,
              stagger: 0.012,
              ease: "power2.out",
              onComplete: () => {
                setCurrentPhase("HERO");
                lockPage(false);
              },
            })];
          },
        })];
      },
    });
    transitionRef.current = timeline;

    if (forward) {
      timeline.to(canvasLayer, { opacity: 1, duration: fadeDuration, ease: "power2.out" }, 0);
      timeline.to(targets, {
        opacity: 0,
        duration: fadeDuration,
        stagger: 0.012,
        ease: "power2.out",
      }, 0);
    } else {
      if (hasLaptopImage && laptopLayer) {
        timeline.to(canvasLayer, { opacity: 1, duration: fadeDuration, ease: "power2.out" }, 0);
        timeline.to(laptopLayer, { opacity: 0, duration: fadeDuration, ease: "power2.out" }, 0);
      }
      timeline.to(targets, {
        opacity: 0,
        duration: fadeDuration,
        stagger: 0.008,
        ease: "power2.out",
      }, 0);
    }

    timeline.to(proxy, {
      progress: forward ? 1 : 0,
      duration,
      ease: reduceMotion ? "power1.out" : "power2.inOut",
      onUpdate: () => seekAndPaint(proxy.progress),
    }, 0);
  }, [
    getHeroFadeTargets,
    hasLaptopImage,
    isReady,
    lockPage,
    onUnavailable,
    seekAndPaint,
    setCurrentPhase,
  ]);

  useEffect(() => {
    requestRef.current = requestTransition;
    return () => {
      requestRef.current = null;
    };
  }, [requestRef, requestTransition]);

  useEffect(() => {
    if (!enabled) return;
    let touchStart: { x: number; y: number } | null = null;
    const clearConsumedGesture = () => {
      gestureConsumedRef.current = false;
      gestureTimerRef.current = null;
    };
    const refreshGestureTimer = () => {
      if (gestureTimerRef.current !== null) window.clearTimeout(gestureTimerRef.current);
      gestureTimerRef.current = window.setTimeout(clearConsumedGesture, 260);
    };

    const onWheel = (event: WheelEvent) => {
      const current = phaseRef.current;
      const inTransition = current === "TRANSITION_FORWARD" || current === "TRANSITION_REVERSE";
      if (inTransition || gestureConsumedRef.current) {
        if (inTransition || current === "LAPTOP") event.preventDefault();
        refreshGestureTimer();
        return;
      }
      if (Math.abs(event.deltaY) < 24) return;
      const direction = event.deltaY > 0 ? "forward" : "reverse";
      const allowed = (direction === "forward" && current === "HERO") ||
        (direction === "reverse" && current === "LAPTOP");
      if (!allowed) return;
      if (isReady) {
        event.preventDefault();
        gestureConsumedRef.current = true;
        refreshGestureTimer();
        requestRef.current?.(direction);
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      touchStart = touch ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      const current = phaseRef.current;
      if (current === "TRANSITION_FORWARD" || current === "TRANSITION_REVERSE" || current === "LAPTOP") {
        event.preventDefault();
      }
    };
    const onTouchEnd = (event: TouchEvent) => {
      const start = touchStart;
      const touch = event.changedTouches[0];
      touchStart = null;
      if (!start || !touch || gestureConsumedRef.current) return;
      const deltaY = start.y - touch.clientY;
      if (Math.abs(deltaY) < 55) return;
      const current = phaseRef.current;
      const direction = deltaY > 0 ? "forward" : "reverse";
      const allowed = (direction === "forward" && current === "HERO") ||
        (direction === "reverse" && current === "LAPTOP");
      if (!allowed || !isReady) return;
      event.preventDefault();
      gestureConsumedRef.current = true;
      refreshGestureTimer();
      requestRef.current?.(direction);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(target?.tagName ?? "")) return;
      const current = phaseRef.current;
      const forward = (event.key === "ArrowDown" || event.key === "PageDown") && current === "HERO";
      const reverse = (event.key === "ArrowUp" || event.key === "PageUp") && current === "LAPTOP";
      if ((forward || reverse) && isReady) {
        event.preventDefault();
        requestRef.current?.(forward ? "forward" : "reverse");
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      if (gestureTimerRef.current !== null) window.clearTimeout(gestureTimerRef.current);
      transitionRef.current?.kill();
      completionTweensRef.current.forEach((tween) => tween.kill());
      completionTweensRef.current = [];
      if (completionFrameRef.current !== null) cancelAnimationFrame(completionFrameRef.current);
      lockPage(false);
    };
  }, [enabled, isReady, lockPage, requestRef]);

  useEffect(() => () => {
    transitionRef.current?.kill();
    completionTweensRef.current.forEach((tween) => tween.kill());
    if (completionFrameRef.current !== null) cancelAnimationFrame(completionFrameRef.current);
    lockPage(false);
    const video = sequenceRef.current.video;
    video?.pause();
    if (video) {
      video.removeAttribute("src");
      video.load();
    }
  }, [lockPage]);

  return (
    <div
      className="cinematic-transition-layer pointer-events-none absolute inset-0 z-[60]"
      data-transition-phase={phase}
      aria-hidden="true"
      style={{ visibility: showCanvas || showLaptopImage ? "visible" : "hidden" }}
    >
      <div ref={canvasLayerRef} className="absolute inset-0" style={{ opacity: 0 }}>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      </div>
      {hasLaptopImage && (
        <div
          ref={laptopLayerRef}
          className="absolute inset-0 bg-[#242326]"
          style={{ opacity: 0 }}
        >
          {/* Static destination image uses the same full-stage cover/contain geometry as the canvas. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={LAPTOP_SRC}
            alt=""
            className="cinematic-laptop-image absolute inset-0 h-full w-full object-cover object-center"
          />
          {/* Reserved blank screen overlay for the later real project-video showcase. */}
          <div className="pointer-events-none absolute inset-0" data-laptop-screen-stage />
        </div>
      )}
    </div>
  );
}
