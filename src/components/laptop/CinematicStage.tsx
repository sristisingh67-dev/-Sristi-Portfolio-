"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { sectionEvent, sectionFromHash, type SectionId } from "@/components/navigation/sections";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import "./showcase.css";
import projects from "../../../public/projects/projects.json";
import { useProjectSelection } from "@/components/ProjectSelection";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
  onSection: (id: SectionId) => void;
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
// Outer bezel and base in the 1671 × 941 still, excluding the studio backdrop.
const chassis = { x: 280, y: 112, width: 1111, height: 692 };
const topY = chassis.y / 941;
const baseY = (chassis.y + chassis.height) / 941;

// Paint in the still's coordinate system, leaving the display and silver body clear.
function lightBackdrop(ctx: CanvasRenderingContext2D, background: string) {
  const vertical = ctx.createLinearGradient(0, 0, 0, 1);
  vertical.addColorStop(0, background);
  vertical.addColorStop(topY, "transparent");
  vertical.addColorStop(baseY, "transparent");
  vertical.addColorStop(0.925, "#19191bdc");
  vertical.addColorStop(1, background);
  ctx.fillStyle = vertical;
  ctx.fillRect(0, 0, 1, 1);

  const sides = ctx.createLinearGradient(0, 0, 1, 0);
  sides.addColorStop(0, background);
  sides.addColorStop(0.17, "transparent");
  sides.addColorStop(0.83, "transparent");
  sides.addColorStop(1, background);
  ctx.fillStyle = sides;
  ctx.fillRect(0, 0, 1, 1);

  ctx.translate(0.5, baseY + 0.024);
  ctx.scale(0.36, 0.023);
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shadow.addColorStop(0, "#0c0c0d96");
  shadow.addColorStop(0.65, "#0c0c0d4d");
  shadow.addColorStop(1, "transparent");
  ctx.fillStyle = shadow;
  ctx.fillRect(-1, -1, 2, 2);
}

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

function ProjectDetails({ active, visible, select }: { active: number; visible: boolean; select: (index: number) => void }) {
  const item = projects[active];
  return (
    <section className="project-showcase" aria-label="Selected work" inert={!visible}>
      <div className="work-safe" aria-hidden="true" />
      <div className="work-bay" aria-hidden="true">
        <div className="work-chassis" style={{
          aspectRatio: `${chassis.width} / ${chassis.height}`,
          width: `min(100cqw, ${100 * chassis.width / chassis.height}cqh)`,
        }} />
      </div>
      <h2>01 — SELECTED WORK</h2>
      <div className="work-explore" aria-hidden="true">
        Explore projects <ChevronDown size={15} />
      </div>
      <nav aria-label="Choose project">
        <button type="button" aria-label="Previous project" disabled={active === 0}
          onClick={() => select(active - 1)}><ChevronUp size={16} aria-hidden /></button>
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
        <button type="button" aria-label="Next project" disabled={active === projects.length - 1}
          onClick={() => select(active + 1)}><ChevronDown size={16} aria-hidden /></button>
      </nav>
      <div className="work-footer" aria-live="polite" aria-atomic="true">
        <div className="work-count" key={item.id}>
          <strong>{numberLabel(active + 1)}</strong> / {numberLabel(projects.length)}
        </div>
        {/* Stack all text in the same grid cells so even the longest project reserves its space. */}
        {projects.map((entry, i) => (
          <div className="work-copy" key={entry.id} aria-hidden={i !== active}>
            <div className="work-identity">
              <h3>{entry.title}</h3>
              <span>{entry.category}</span>
            </div>
            <p className="work-summary">{entry.description}</p>
            <p className="work-stack">{entry.stack.join(" · ")}</p>
          </div>
        ))}
        <div className="work-links">
          <Link
            className="work-case"
            href={`/projects/${item.id}`}
            onNavigate={() => history.replaceState(null, "", `/?project=${item.id}#work`)}
          >
            Explore Project <ArrowUpRight size={14} aria-hidden/>
          </Link>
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
  onSection,
  enabled,
  onUnavailable,
}: CinematicStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const projectRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<((next: number) => void) | null>(null);
  const { active, initialWork, selectProject, showAll } = useProjectSelection();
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

    const workLayer = canvas.parentElement!;
    const box = workLayer.querySelector<HTMLElement>(".work-chassis")!;
    const navbar = document.querySelector<HTMLElement>('header[aria-label="Primary navigation"]');
    const clips = Array.from(project.querySelectorAll("video"));
    let index = initialWork ?? 0;
    let fade: gsap.core.Tween | undefined;
    let pending: HTMLVideoElement | undefined;
    clips.forEach((clip, i) => {
      clip.style.opacity = i === index ? "1" : "0";
      clip.style.zIndex = "0";
    });
    const playClip = (clip: HTMLVideoElement) => {
      if (document.hidden || window.scrollY >= canvas.clientHeight ||
          canvas.dataset.transitionPhase !== "LAPTOP" || clip !== clips[index]) return;
      clip.playbackRate = 2;
      void clip.play().catch(() => {
        // Reversing the dive can interrupt a pending play request.
      });
    };
    const syncPlayback = () => {
      const clip = clips[index];
      if (document.hidden || window.scrollY >= canvas.clientHeight) clip.pause();
      else if (clip.paused) playClip(clip);
    };
    document.addEventListener("visibilitychange", syncPlayback);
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
        if (reduced.matches) {
          incoming.style.opacity = "1";
          outgoing.style.opacity = "0";
          return;
        }
        // Blend over an opaque paused frame so the screen never dims mid-fade.
        incoming.style.zIndex = "1";
        fade = gsap.to(incoming, {
          opacity: 1,
          duration: 0.42,
          ease: "sine.inOut",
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
        if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
        switchTo(next);
      }
    };
    const cueClip = (next: number) => {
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
    // Do not interrupt the showcase's own crossfade when its selection propagates.
    syncSelection.current = next => {
      if (index !== next || pending) cueClip(next);
    };
    let disposed = false;
    let video: HTMLVideoElement | null = null;
    let frames: HTMLImageElement[] | null = null;
    let laptop: HTMLImageElement | null = null;
    let ready = false;
    let forward = false;
    let directWork = false;
    let failed = false;
    const motion = { progress: 0, blend: 0 };
    const background = getComputedStyle(stage).getPropertyValue("--color-charcoal").trim();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let hasProjectFrame = false;
    const syncProject = () => {
      if (laptop && canvas.dataset.transitionPhase === "LAPTOP" && clips[index].readyState >= 2) {
        hasProjectFrame = true;
      }
      // Fade the paused frame with the laptop on reverse, including direction changes.
      project.style.opacity = String(hasProjectFrame ? motion.blend : 0);
      if (motion.blend === 0) hasProjectFrame = false;
    };

    // All coordinates are local to #work. Scrolling moves the artwork, video
    // and copy together, even between animation frames.
    const paint = () => {
      const source = frames?.[Math.round(motion.progress * (FRAME_COUNT - 1))] ?? video;
      const settled = laptop && motion.blend === 1;
      if (!source || (!settled && video && (video.seeking || video.readyState < 2))) return;
      const bounds = canvas.getBoundingClientRect();
      const { width, height } = bounds;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio, 2);
      const w = Math.round(width * ratio);
      const h = Math.round(height * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);

      const rect = box.getBoundingClientRect();
      const scale = rect.width / chassis.width;
      const x = rect.left - bounds.left - chassis.x * scale;
      const y = rect.top - bounds.top - chassis.y * scale;
      const dw = 1671 * scale;
      const dh = 941 * scale;

      if (!settled) {
        const sw = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
        const sh = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
        const start = parseObjectPosition(getComputedStyle(hero).objectPosition);
        const cover = Math.max(width / sw, height / sh);
        // Keep the dive full-bleed until its final approach. Reverse uses the same path.
        const t = gsap.utils.clamp(0, 1, (motion.progress - .68) / .32);
        const ease = t * t * (3 - 2 * t);
        const movieWidth = sw * cover * (1 - ease) + dw * ease;
        const movieHeight = movieWidth * sh / sw;
        const left = (width - sw * cover) * start.x * (1 - ease) + x * ease;
        const top = (height - sh * cover) * start.y * (1 - ease) + y * ease;
        ctx.drawImage(source, left, top, movieWidth, movieHeight);
      }
      if (laptop && motion.blend > 0) {
        ctx.save();
        ctx.globalAlpha = motion.blend;
        ctx.drawImage(laptop, x, y, dw, dh);
        ctx.translate(x, y);
        ctx.scale(dw, dh);
        lightBackdrop(ctx, background);
        ctx.restore();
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
    const sections = ["about", "skills", "journey", "contact"].map(id => document.getElementById(id)!);
    const visibleSection = (): SectionId => {
      const center = (window.innerHeight + (window.innerWidth < 768 ? 64 : 72)) / 2;
      for (const section of sections) {
        const { top, bottom } = section.getBoundingClientRect();
        if (top <= center && bottom > center) return section.id as SectionId;
      }
      return canvas.dataset.transitionPhase === "LAPTOP" || forward ? "work" : "home";
    };
    const updateSection = () => onSection(visibleSection());
    const syncLocation = (id: SectionId) => {
      if (sectionFromHash() !== id && (location.hash || id !== "home")) {
        history.replaceState(null, "", "#" + id);
      }
      onSection(id);
    };
    const phase = (value: CinematicPhase) => {
      stage.dataset.cinematicPhase = canvas.dataset.transitionPhase = value;
      stage.inert = value !== "HERO";
      updateSection();
      setShowDetails(value === "LAPTOP" && !!laptop);
      if (value === "LAPTOP" && laptop) {
        selectProject(index);
        paint();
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
        onComplete: () => { phase("LAPTOP"); syncLocation(visibleSection()); },
        onReverseComplete: () => { phase("HERO"); syncLocation(visibleSection()); },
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
        syncLocation(visibleSection());
      } else if (forward) {
        timeline.play();
      } else {
        timeline.reverse();
      }
    };

    // Direct navigation seeks the same timeline, keeping reverse scrolling intact.
    const seekStage = (work: boolean) => {
      forward = work;
      timeline.pause().progress(work ? 1 : 0, true);
      if (work) render();
      phase(work ? "LAPTOP" : "HERO");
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
      if (directWork && laptop) seekStage(true);
      else if (forward) play();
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
      directWork = false;
      forward = next;
      if (ready) play();
    };
    const captures = (delta: number) => {
      if (skippingWork || failed || window.scrollY > 0 || document.querySelector('[role="dialog"], dialog[open]')) return false;
      if (fade || pending || timeline.isActive()) return true;
      if (canvas.dataset.transitionPhase === "LAPTOP") {
        if (delta > 0 && workLayer.offsetHeight > canvas.clientHeight + 1) return false;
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
      if (window.scrollY > 0 || event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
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
      if (canvas.dataset.transitionPhase === "LAPTOP" && window.scrollY === 0 &&
          (e.key === "ArrowRight" || e.key === "ArrowLeft") && !document.querySelector('dialog[open], [role="dialog"]')) {
        const next = index + (e.key === "ArrowRight" ? 1 : -1);
        if (!e.repeat && clips[next]) selectRef.current?.(next);
        return;
      }
      const down = ["ArrowDown", "PageDown"].includes(e.key);
      if (!down && !["ArrowUp", "PageUp", "Escape"].includes(e.key)) return;
      const delta = down ? 1 : -1;
      if (!captures(delta)) return;
      e.preventDefault();
      if (!e.repeat) gesture(delta);
    };
    // Direct anchor navigation can leave home without running the dive.
    const syncHomePosition = () => stage.toggleAttribute("data-away-from-home", window.scrollY > 0);
    let lastY = window.scrollY;
    let movingDown = false;
    let atTop = window.scrollY <= 0;
    let skippingWork = false;
    const onScroll = () => {
      // Only enter stack mode when leaving the laptop, never on subsequent skills scrolls.
      if (!skippingWork && atTop && window.scrollY > 0 && canvas.dataset.transitionPhase === "LAPTOP") {
        selectProject(index);
      }
      if (window.scrollY !== lastY) movingDown = window.scrollY > lastY;
      lastY = window.scrollY;
      atTop = window.scrollY <= 0;
      if (!atTop) skippingWork = false;
      syncHomePosition();
      updateSection();
      if (canvas.dataset.transitionPhase !== "LAPTOP") return;
      syncPlayback();
    };
    const navigate = (id: SectionId, smooth: boolean) => {
      // Cancel unfinished clip changes and the trackpad burst that started them.
      consumed = swiped = false;
      start = undefined;
      wheel = 0;
      if (pending || fade) cueClip(index);
      directWork = id === "work";
      skippingWork = id !== "home" && !directWork && window.scrollY === 0;
      if (id === "skills" && canvas.dataset.transitionPhase !== "LAPTOP") showAll();
      if (id === "home" || directWork) {
        window.scrollTo({ top: 0, behavior: "instant" });
        if (directWork && (failed || (ready && !laptop))) return onUnavailable();
        if (!directWork || ready) seekStage(directWork);
        else forward = true;
      } else {
        if (canvas.dataset.transitionPhase !== "LAPTOP") seekStage(false);
        const target = document.getElementById(id)!;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start", behavior: smooth && !reduced.matches ? "smooth" : "instant" });
      }
      onScroll();
      onSection(id);
    };

    // Initial fragment scrolling, restoration and ScrollTrigger's initial refresh
    // can all occur during hydration. Resolve the requested section after layout.
    const destination = sectionFromHash() ?? (initialWork !== undefined ? "work" : undefined);
    let restoring = !!destination;
    let restoreFrame = 0;
    const finishRestore = () => {
      restoreFrame = requestAnimationFrame(() => {
        if (!restoring || !destination) return;
        restoring = false;
        navigate(destination, false);
      });
    };
    const cancelRestore = () => { restoring = false; };
    const onScrollEnd = () => {
      if (restoring || timeline.isActive() || (directWork && !ready)) return;
      // A short wheel stroke can leave the fixed navbar across the bezel.
      // Resolve only the desktop Work/About boundary, never a tall mobile panel.
      if (canvas.dataset.transitionPhase === "LAPTOP" &&
          workLayer.offsetHeight <= canvas.clientHeight + 1 &&
          window.scrollY > 0 && window.scrollY < stage.offsetHeight - 1) {
        const id = movingDown ? "about" : "work";
        syncLocation(id);
        navigate(id, true);
        return;
      }
      syncLocation(visibleSection());
    };
    const followLink = (event: Event) => {
      cancelRestore();
      const id = (event as CustomEvent<SectionId>).detail;
      const previous = visibleSection();
      if (previous !== id && sectionFromHash() !== previous) history.replaceState(null, "", "#" + previous);
      if (sectionFromHash() !== id) history.pushState(null, "", "#" + id);
      navigate(id, true);
    };
    const followHistory = () => {
      cancelRestore();
      navigate(sectionFromHash() ?? (initialWork !== undefined ? "work" : "home"), false);
    };
    window.addEventListener(sectionEvent, followLink);
    window.addEventListener("hashchange", followHistory);
    window.addEventListener("resize", updateSection);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    if (destination) {
      if (document.readyState === "complete") finishRestore();
      else window.addEventListener("pageshow", finishRestore, { once: true });
      window.addEventListener("pointerdown", cancelRestore, { once: true });
      window.addEventListener("wheel", cancelRestore, { once: true, passive: true });
      window.addEventListener("keydown", cancelRestore, { once: true });
      navigate(destination, false);
    } else onScroll();
    requestRef.current = request;
    let stageHeight = stage.offsetHeight;
    let refreshFrame = 0;
    const measure = () => {
      // Home supplies the document space behind the cinematic layers.
      // A short mobile viewport may need more than one screen for the controls.
      const navHeight = `${navbar?.offsetHeight ?? 0}px`;
      if (workLayer.style.getPropertyValue("--work-nav") !== navHeight) {
        workLayer.style.setProperty("--work-nav", navHeight);
      }
      const workHeight = `${workLayer.offsetHeight}px`;
      if (stage.style.getPropertyValue("--work-height") !== workHeight) {
        stage.style.setProperty("--work-height", workHeight);
      }
      // Short screens can change the offset of downstream triggers without a window resize.
      const height = stage.offsetHeight;
      if (height !== stageHeight) {
        stageHeight = height;
        cancelAnimationFrame(refreshFrame);
        refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
      }
      paint();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    observer.observe(workLayer);
    observer.observe(box);
    // Row heights can move the chassis without changing its own dimensions.
    workLayer.querySelectorAll(".work-safe, .project-showcase h2, .work-bay, .work-footer")
      .forEach(row => observer.observe(row));
    observer.observe(stage);
    if (navbar) observer.observe(navbar);
    measure();
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", syncPlayback);
      fade?.kill();
      if (pending) pending.onloadeddata = pending.onerror = null;
      clips.forEach((clip) => clip.removeEventListener("loadeddata", syncProject));
      observer.disconnect();
      cancelAnimationFrame(refreshFrame);
      stage.style.removeProperty("--work-height");
      window.removeEventListener(sectionEvent, followLink);
      window.removeEventListener("hashchange", followHistory);
      window.removeEventListener("resize", updateSection);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("pageshow", finishRestore);
      window.removeEventListener("pointerdown", cancelRestore);
      window.removeEventListener("wheel", cancelRestore);
      window.removeEventListener("keydown", cancelRestore);
      cancelAnimationFrame(restoreFrame);
      stage.removeAttribute("data-away-from-home");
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
  }, [enabled, heroImageRef, onUnavailable, requestRef, stageRef, selectProject, initialWork, showAll, onSection]);

  useEffect(() => {
    syncSelection.current?.(active);
    if (!enabled) return;
    const url = new URL(location.href);
    const slug = projects[active].id;
    if (url.searchParams.has("project")) url.searchParams.set("project", slug);
    if (url.pathname.startsWith("/work/")) url.pathname = `/work/${slug}`;
    if (url.href !== location.href) history.replaceState(null, "", url);
  }, [active, enabled, heroImageRef, onUnavailable, requestRef, stageRef]);

  return (
    <div id="work" className="pointer-events-none absolute inset-x-0 top-0">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[60] h-dvh w-full"
        style={{ visibility: "hidden", opacity: 0 }}
      />
      <div
        ref={projectRef}
        className="pointer-events-none absolute z-[60]"
        style={{ opacity: 0 }}
      >
        {projects.map(({ video }) => (
          <ProjectVideo key={video} src={`/projects/${video}`} />
        ))}
      </div>
      <ProjectDetails active={active} visible={showDetails} select={(next) => selectRef.current?.(next)} />
    </div>
  );
}
