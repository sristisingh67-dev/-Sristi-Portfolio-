"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import type { ImagePoint } from "@/lib/image-geometry";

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
const FRAME_DURATION = 2.65;
const FRAME_BASE = "/assets/videos/dive-frames/frame-";
const VIDEO_SRC = "/assets/videos/dive.mp4";
const LAPTOP_SRC = "/assets/laptop/laptop-only.png";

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

  useEffect(() => {
    if (!enabled) return;
    const stage = stageRef.current;
    const hero = heroImageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!stage || !hero || !canvas || !ctx) return;

    let disposed = false;
    let video: HTMLVideoElement | null = null;
    let frames: HTMLImageElement[] | null = null;
    let laptop: HTMLImageElement | null = null;
    let ready = false;
    let forward = false;
    let failed = false;
    const motion = { progress: 0, blend: 0 };
    const background = getComputedStyle(stage).getPropertyValue("--color-charcoal").trim();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Keep the last decoded pixels on screen throughout asynchronous MP4 seeks.
    const paint = () => {
      const frame = frames?.[Math.round(motion.progress * (FRAME_COUNT - 1))];
      const source = frame ?? video;
      if (!source || (video && (video.seeking || video.readyState < 2))) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio, 2);
      const w = Math.round(width * ratio);
      const h = Math.round(height * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);

      const sw = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
      const sh = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
      const p = video ? video.currentTime / video.duration : motion.progress;
      const t = Math.min(1, p / 0.85);
      const ease = t * t * (3 - 2 * t);
      const start = parseObjectPosition(getComputedStyle(hero).objectPosition);
      const cover = Math.max(width / sw, height / sh);
      // The floating laptop spans 66% of the original width and 74% of its height.
      const end = Math.min(cover, width / (sw * 0.74), height / (sh * 0.84));
      const scale = cover + (end - cover) * ease;
      const dw = sw * scale;
      const dh = sh * scale;
      const x = (width - dw) * (start.x + (0.5 - start.x) * ease);
      const y = (height - dh) * (start.y + (0.5 - start.y) * ease);
      ctx.drawImage(source, x, y, dw, dh);
      if (laptop && motion.blend > 0) {
        ctx.globalAlpha = motion.blend;
        ctx.drawImage(laptop, x, y, dw, dh);
        ctx.globalAlpha = 1;
      }
    };

    const render = (alreadyPainted = false) => {
      if (video) {
        if (video.seeking) return;
        const target = motion.progress * Math.max(0, video.duration - 0.01);
        if (Math.abs(video.currentTime - target) > 0.012) {
          video.currentTime = target;
          return;
        }
      }
      if (!alreadyPainted) paint();
    };

    const phase = (value: CinematicPhase) => {
      stage.dataset.cinematicPhase = canvas.dataset.transitionPhase = value;
      stage.inert = value !== "HERO";
    };
    phase("HERO");
    let timeline: gsap.core.Timeline;
    const context = gsap.context(() => {
      timeline = gsap.timeline({
        paused: true,
        onComplete: () => phase("LAPTOP"),
        onReverseComplete: () => phase("HERO"),
      });
      timeline
        .to(canvas, { autoAlpha: 1, duration: 0.24, ease: "none" })
        .to(motion, { progress: 1, duration: FRAME_DURATION, ease: "power1.inOut", onUpdate: render })
        .to(motion, { blend: 1, duration: 0.32, ease: "none", onUpdate: paint });
    }, stage);

    const play = () => {
      phase(forward ? "TRANSITION_FORWARD" : "TRANSITION_REVERSE");
      if (reduced.matches || timeline.progress() === Number(forward)) {
        timeline.pause().progress(Number(forward));
        phase(forward ? "LAPTOP" : "HERO");
      } else if (forward) {
        timeline.play();
      } else {
        timeline.reverse();
      }
    };

    const prepare = async () => {
      const manifest = await loadAssetManifest();
      if (disposed) return;
      const still = manifest.laptop ? loadImage(LAPTOP_SRC).catch(() => null) : null;
      if (manifest.video) {
        video = await loadVideo(VIDEO_SRC).catch(() => null);
        if (video && !disposed) {
          video.onseeked = () => {
            paint();
            render(true);
          };
        }
      }
      if (!video && manifest.frameSequence && !disposed) {
        const sequence: HTMLImageElement[] = [];
        for (let i = 1; i <= FRAME_COUNT && !disposed; i += 8) {
          const batch = Array.from({ length: Math.min(8, FRAME_COUNT - i + 1) },
            (_, j) => loadImage(`${FRAME_BASE}${String(i + j).padStart(4, "0")}.webp`));
          sequence.push(...await Promise.all(batch));
        }
        frames = sequence;
      }
      laptop = await still;
      if (disposed) return;
      if (!video && !frames) throw new Error("No playable dive media");
      paint();
      ready = true;
      if (forward) play();
    };
    void prepare().catch(() => {
      if (disposed) return;
      failed = true;
      if (forward) onUnavailable();
    });

    const request = (direction: DiveDirection) => {
      if (failed) return onUnavailable();
      const next = direction === "forward";
      if (next === forward) return;
      forward = next;
      if (ready) play();
    };
    const gesture = (delta: number, event: Event) => {
      if (failed || stage.querySelector('[role="dialog"]')) return;
      if ((delta > 0) === forward && !timeline.isActive()) return;
      if (event.cancelable) event.preventDefault();
      request(delta > 0 ? "forward" : "reverse");
    };
    let wheel = 0;
    let last = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      if (event.timeStamp - last > 160 || wheel * event.deltaY < 0) wheel = 0;
      last = event.timeStamp;
      wheel += event.deltaY * (event.deltaMode ? 16 : 1);
      if (Math.abs(wheel) >= 8) gesture(wheel, event);
    };
    let start: Touch | undefined;
    const onStart = (e: TouchEvent) => {
      start = e.touches.length === 1 ? e.touches[0] : undefined;
    };
    const onMove = (e: TouchEvent) => {
      if (!start || e.touches.length !== 1) return;
      const dy = start.clientY - e.touches[0].clientY;
      if (Math.abs(dy) <= Math.abs(start.clientX - e.touches[0].clientX)) return;
      if (Math.abs(dy) >= 24) {
        gesture(dy, e);
        start = undefined;
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target instanceof HTMLElement &&
        e.target.closest("input, textarea, select, [contenteditable]"))) return;
      if (["ArrowDown", "PageDown"].includes(e.key)) gesture(1, e);
      if (["ArrowUp", "PageUp", "Escape"].includes(e.key) && forward) gesture(-1, e);
    };
    requestRef.current = request;
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("keydown", onKey);
      requestRef.current = null;
      context.revert();
      phase("HERO");
      if (video) {
        video.onseeked = null;
        video.removeAttribute("src");
        video.load();
      }
    };
  }, [enabled, heroImageRef, onUnavailable, requestRef, stageRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] h-dvh w-full"
      style={{ visibility: "hidden", opacity: 0 }}
    />
  );
}
