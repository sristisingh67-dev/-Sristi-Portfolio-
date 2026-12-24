"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import "./showcase.css";
import projects from "../../../public/projects/projects.json";
import { useProjectSelection } from "@/components/ProjectSelection";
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

// Inner display, excluding the webcam and hinge, in laptop-only.png pixels.
const screen = { x: 392 / 1671, y: 143 / 941, width: 890 / 1671, height: 511 / 941 };

function ProjectVideo({ src }: { src: string }) {
  return (
    <video
      src={src}
      muted
      playsInline
      loop
      preload="auto"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

const numberLabel = (n: number) => String(n).padStart(2, "0");

function ProjectDetails({ active, select }: { active: number; select: (index: number) => void }) {
  const item = projects[active];
  return (
    <section className="project-showcase" aria-label="Selected work">
      <h2>Selected work</h2>
      <div className="work-explore" aria-hidden="true">
        Explore projects <ChevronDown size={15} />
      </div>
      <nav aria-label="Choose project">
        {projects.map(({ title, video }, i) => (
          <button
            key={video}
            type="button"
            aria-label={title}
            aria-current={i === active ? "true" : undefined}
            onClick={() => select(i)}
          >
            <span>{numberLabel(i + 1)}</span>
          </button>
        ))}
      </nav>
      <div className="work-footer" aria-live="polite" aria-atomic="true">
        <div className="work-count">
          <strong>{numberLabel(active + 1)}</strong> / {numberLabel(projects.length)}
        </div>
        <div className="work-identity" key={item.video}>
          <h3>{item.title}</h3>
          <span>{item.category}</span>
        </div>
        <p className="work-summary" key={item.description}>{item.description}</p>
        <p className="work-stack" key={item.title}>{item.stack.join(" · ")}</p>
        <div className="work-links">
          <Link className="work-case" href={`/projects/${item.id}`}>Explore Project <ArrowUpRight size={14} aria-hidden/></Link>
          {item.liveUrl && (
            <a href={item.liveUrl} target="_blank" rel="noopener noreferrer">
              Live Site <ArrowUpRight size={14} />
            </a>
          )}
          <a href={item.repositoryUrl} target="_blank" rel="noopener noreferrer">
            GitHub <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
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
  const projectRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<((next: number) => void) | null>(null);
  const { active, initialWork, selectProject } = useProjectSelection();
  const [showDetails, setShowDetails] = useState(false);
  const syncSelection = useRef<((next: number) => void) | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const stage = stageRef.current;
    const hero = heroImageRef.current;
    const canvas = canvasRef.current;
    const project = projectRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!stage || !hero || !canvas || !ctx || !project) return;

    const clips = Array.from(project.querySelectorAll("video"));
    let index = initialWork ?? 0;
    let fade: gsap.core.Tween | undefined;
    let pending: HTMLVideoElement | undefined;
    clips.forEach((clip, i) => {
      clip.style.opacity = i === index ? "1" : "0";
      clip.style.zIndex = "0";
    });
    const playClip = (clip: HTMLVideoElement) => {
      clip.playbackRate = 2;
      void clip.play().catch(() => {
        // Reversing the dive can interrupt a pending play request.
      });
    };
    const switchTo = (next: number) => {
      const outgoing = clips[index];
      const incoming = clips[next];
      const clearPending = () => {
        incoming.onloadeddata = incoming.onerror = null;
        pending = undefined;
      };
      const begin = () => {
        clearPending();
        outgoing.pause();
        index = next;
        selectProject(index);
        playClip(incoming);
        syncProject();
        // Blend over an opaque paused frame so the screen never dims mid-fade.
        incoming.style.zIndex = "1";
        fade = gsap.to(incoming, {
          opacity: 1,
          duration: 0.5,
          ease: "power1.inOut",
          onComplete: () => {
            outgoing.style.opacity = "0";
            incoming.style.zIndex = "0";
            fade = undefined;
          },
        });
      };
      if (incoming.readyState >= 2) return begin();
      pending = incoming;
      incoming.onloadeddata = begin;
      incoming.onerror = clearPending;
      incoming.load();
    };

    selectRef.current = (next) => {
      if (canvas.dataset.transitionPhase === "LAPTOP" && !pending && !fade && next !== index) {
        switchTo(next);
      }
    };
    // A selection made below the stage only needs to cue the corresponding clip.
    syncSelection.current = (next) => {
      if (index === next && !pending) return;
      if (pending) pending.onloadeddata = pending.onerror = null;
      pending = undefined;
      fade?.kill();
      fade = undefined;
      index = next;
      clips.forEach((clip, i) => {
        clip.style.opacity = i === index ? "1" : "0";
        clip.style.zIndex = "0";
        if (i !== index) clip.pause();
      });
      if (canvas.dataset.transitionPhase === "LAPTOP" && window.scrollY < canvas.clientHeight) {
        playClip(clips[index]);
      }
    };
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
    let hasProjectFrame = false;
    const syncProject = () => {
      if (laptop && !video?.seeking && canvas.dataset.transitionPhase === "LAPTOP" && clips[index].readyState >= 2) {
        hasProjectFrame = true;
      }
      // Fade the paused frame with the laptop on reverse, including direction changes.
      project.style.opacity = String(hasProjectFrame ? motion.blend : 0);
      if (motion.blend === 0) hasProjectFrame = false;
    };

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
        Object.assign(project.style, {
          left: `${x + dw * screen.x}px`,
          top: `${y + dh * screen.y}px`,
          width: `${dw * screen.width}px`,
          height: `${dh * screen.height}px`,
        });
      }
      if (hasProjectFrame || motion.blend > 0) syncProject();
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

    clips.forEach((clip) => clip.addEventListener("loadeddata", syncProject));
    const phase = (value: CinematicPhase) => {
      stage.dataset.cinematicPhase = canvas.dataset.transitionPhase = value;
      stage.inert = value !== "HERO";
      setShowDetails(value === "LAPTOP" && !!laptop);
      if (value === "LAPTOP" && laptop) {
        syncProject();
        playClip(clips[index]);
      } else {
        clips[index].pause();
        if (value === "HERO") {
          hasProjectFrame = false;
          project.style.opacity = "0";
        }
      }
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
      if (initialWork !== undefined && laptop && !forward) {
        // Seek to the finished composition while retaining the reverse timeline.
        forward = true;
        timeline.pause().progress(1, true);
        render();
        phase("LAPTOP");
      } else if (forward) play();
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
    const captures = (delta: number) => {
      if (failed || window.scrollY > 0 || stage.querySelector('[role="dialog"]')) return false;
      if (fade || pending || timeline.isActive()) return true;
      if (canvas.dataset.transitionPhase === "LAPTOP") {
        return delta < 0 || index < clips.length - 1;
      }
      return delta > 0 || forward;
    };
    const gesture = (delta: number) => {
      if (fade || pending) return;
      if (canvas.dataset.transitionPhase === "LAPTOP") {
        const next = index + Math.sign(delta);
        if (next >= 0) return switchTo(next);
      }
      request(delta > 0 ? "forward" : "reverse");
    };
    let wheel = 0;
    let last = -Infinity;
    let consumed = false;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      // Require a quiet gap before accepting another same-direction trackpad burst.
      if (event.timeStamp - last > 200 || wheel * event.deltaY < 0) {
        wheel = 0;
        consumed = false;
      }
      last = event.timeStamp;
      if (!consumed && !captures(event.deltaY)) return;
      if (event.cancelable) event.preventDefault();
      if (consumed) return;
      wheel += event.deltaY * (event.deltaMode ? 16 : 1);
      if (Math.abs(wheel) >= 8) {
        consumed = true;
        gesture(wheel);
      }
    };
    let start: Touch | undefined;
    let swiped = false;
    const onStart = (e: TouchEvent) => {
      swiped = false;
      start = e.touches.length === 1 ? e.touches[0] : undefined;
    };
    const onMove = (e: TouchEvent) => {
      if (!start || e.touches.length !== 1) return;
      const dy = start.clientY - e.touches[0].clientY;
      if (!swiped && (Math.abs(dy) <= Math.abs(start.clientX - e.touches[0].clientX) || !captures(dy))) return;
      if (e.cancelable) e.preventDefault();
      if (!swiped && Math.abs(dy) >= 24) {
        swiped = true;
        gesture(dy);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target instanceof HTMLElement &&
        e.target.closest("input, textarea, select, [contenteditable]"))) return;
      const down = ["ArrowDown", "PageDown"].includes(e.key);
      if (!down && !["ArrowUp", "PageUp", "Escape"].includes(e.key)) return;
      const delta = down ? 1 : -1;
      if (!captures(delta)) return;
      e.preventDefault();
      if (!e.repeat) gesture(delta);
    };
    // Direct anchor navigation can leave home without running the dive.
    const syncHomePosition = () => stage.toggleAttribute("data-away-from-home", window.scrollY > 0);
    syncHomePosition();
    // Let both fixed layers travel with the page beyond the final project.
    let atTop = window.scrollY <= 0;
    const onScroll = () => {
      // Only enter stack mode when leaving the laptop, never on subsequent skills scrolls.
      if (atTop && window.scrollY > 0 && canvas.dataset.transitionPhase === "LAPTOP") {
        selectProject(index);
      }
      atTop = window.scrollY <= 0;
      syncHomePosition();
      const offset = window.scrollY > 0 ? `0 -${window.scrollY}px` : "";
      canvas.style.translate = project.style.translate = offset;
      if (canvas.dataset.transitionPhase !== "LAPTOP") return;
      const clip = clips[index];
      if (window.scrollY >= canvas.clientHeight) clip.pause();
      else if (clip.paused) playClip(clip);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    requestRef.current = request;
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      disposed = true;
      fade?.kill();
      if (pending) pending.onloadeddata = pending.onerror = null;
      clips.forEach((clip) => clip.removeEventListener("loadeddata", syncProject));
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      stage.removeAttribute("data-away-from-home");
      canvas.style.translate = project.style.translate = "";
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("keydown", onKey);
      requestRef.current = null;
      selectRef.current = null;
      syncSelection.current = null;
      context.revert();
      phase("HERO");
      if (video) {
        video.onseeked = null;
        video.removeAttribute("src");
        video.load();
      }
    };
  }, [enabled, heroImageRef, onUnavailable, requestRef, stageRef, selectProject, initialWork]);

  useEffect(() => {
    syncSelection.current?.(active);
  }, [active, enabled, heroImageRef, onUnavailable, requestRef, stageRef]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] h-dvh w-full"
        style={{ visibility: "hidden", opacity: 0 }}
      />
      <div
        ref={projectRef}
        className="pointer-events-none fixed z-[60] overflow-hidden"
        style={{ opacity: 0 }}
      >
        {projects.map(({ video }) => (
          <ProjectVideo key={video} src={`/projects/${video}`} />
        ))}
      </div>
      {/* The hero containing the canvas is inert while the laptop is active. */}
      {showDetails && createPortal(
        <ProjectDetails active={active} select={(next) => selectRef.current?.(next)} />,
        document.body,
      )}
    </>
  );
}
