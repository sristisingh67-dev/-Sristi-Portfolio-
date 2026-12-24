"use client";

import React, { useLayoutEffect, useSyncExternalStore, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowDownToLine,
  BrainCircuit,
  Code2,
  Compass,
  Cpu,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useAssetLoader } from "@/hooks/useAssetLoader";
import { cn } from "@/lib/utils";
import "./preloader.css";

interface AccordionCategory {
  index: string;
  title: string;
  description: string;
  statusTag: string;
  icon: LucideIcon;
}

const CATEGORIES: AccordionCategory[] = [
  {
    index: "01",
    title: "Development",
    description: "Turning ideas into interactive digital experiences.",
    statusTag: "SYS // FRONTEND ARCHITECTURE",
    icon: Code2,
  },
  {
    index: "02",
    title: "Engineering",
    description: "Connecting technology, logic and innovation.",
    statusTag: "SYS // SYSTEMS & LOGIC",
    icon: Cpu,
  },
  {
    index: "03",
    title: "AI / ML",
    description: "Exploring intelligence through data and algorithms.",
    statusTag: "SYS // NEURAL MODELS",
    icon: BrainCircuit,
  },
  {
    index: "04",
    title: "Design",
    description: "Combining functionality with visual creativity.",
    statusTag: "SYS // CREATIVE DIRECTION",
    icon: Compass,
  },
  {
    index: "05",
    title: "Leadership",
    description: "Collaborating, creating and growing together.",
    statusTag: "SYS // TEAM SYNERGY",
    icon: Users,
  },
  {
    index: "06",
    title: "Experience",
    description: "Learning beyond the classroom.",
    statusTag: "SYS // APPLIED CRAFT",
    icon: Sparkles,
  },
];

const SEGMENT_COUNT = 40;

function getStatusMessage(percent: number): string {
  if (percent >= 100) return "Experience ready.";
  if (percent >= 80) return "Finalising experience...";
  if (percent >= 60) return "Initialising motion...";
  if (percent >= 40) return "Loading experience modules...";
  if (percent >= 20) return "Preparing visual assets...";
  return "Loading interface...";
}

export interface PreloaderProps {
  replay?: boolean;
  onComplete?: () => void;
  essentialImages?: string[];
}

const INTRO_KEY = "portfolio:intro-seen";
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeMotion(update: () => void) {
  const media = window.matchMedia(MOTION_QUERY);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function preferShortIntro() {
  if (window.matchMedia(MOTION_QUERY).matches) return true;
  if (location.hash || performance.getEntriesByType("navigation").some(
    entry => (entry as PerformanceNavigationTiming).type === "back_forward"
  )) return true;
  try {
    return sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
}

export function Preloader({ onComplete, essentialImages, replay }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const panelsContainerRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const shutterLayerRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  useLayoutEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const { loadedCount, totalCount, assetProgress, isAssetsReady, usedFallback } = useAssetLoader({
    essentialImages,
    maxWaitMs: 4200,
    perAssetTimeoutMs: 4000,
  });
  const shortIntro = useSyncExternalStore(
    subscribeMotion,
    replay ? () => window.matchMedia(MOTION_QUERY).matches : preferShortIntro,
    () => false
  );
  const [skipped, setSkipped] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sequence, setSequence] = useState(0);
  const simplified = skipped || shortIntro;

  useLayoutEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const previous = [html.style.overflow, body.style.overflow];
    html.style.overflow = body.style.overflow = "hidden";
    return () => {
      [html.style.overflow, body.style.overflow] = previous;
    };
  }, []);

  useLayoutEffect(() => {
    if (simplified) return;
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-accordion-panel]");
      const clock = { percent: 0 };
      const intro = gsap.timeline();
      // One shared position keeps the incoming and outgoing edges in sync.
      intro.set(panelsContainerRef.current, { "--step": 0 });
      intro.fromTo([headingRef.current, bottomBarRef.current], { opacity: 0, y: 8 }, {
        opacity: 1, y: 0, duration: 0.35, stagger: 0.05, ease: "power2.out",
      }, 0);
      // Keep the entrance independent of the responsive CSS track translation.
      intro.fromTo(panels, { opacity: 0, "--lift": "16px" }, {
        opacity: 1, "--lift": "0px", duration: 0.42, stagger: 0.028, ease: "power3.out",
      }, 0.06);
      panels.forEach((panel, index) => {
        const start = 0.15 + index * 0.46;
        if (index > 0) {
          intro.to(panelsContainerRef.current, {
            "--step": index,
            duration: 0.34,
            ease: "power2.inOut",
          }, start);
        }
        intro.call(() => setActiveIndex(index), [], start);
        intro.fromTo(panel.querySelector(".metallic-sweep"),
          { xPercent: -100 }, { xPercent: 100, duration: 0.48, ease: "sine.inOut" },
          start);
      });
      intro.to(clock, {
        percent: 100, duration: 2.98, ease: "none",
        onUpdate: () => setSequence(Math.floor(clock.percent)),
      }, 0);
    }, rootRef);
    return () => ctx.revert();
  }, [simplified]);

  const canExit = (isAssetsReady || usedFallback) && (simplified || sequence === 100);
  const isComplete = canExit && isAssetsReady;
  // Pace cached loads with the accordion. Outstanding assets cap the sweep.
  const displayProgress = isComplete ? 100 : simplified ? assetProgress
    : Math.min(sequence, 34 + Math.floor(assetProgress * 0.65));
  const activeSegments = Math.floor(displayProgress * SEGMENT_COUNT / 100);

  useLayoutEffect(() => {
    if (!canExit) return;
    const root = rootRef.current;
    const ctx = gsap.context(() => {
      const exit = gsap.timeline({
        onComplete: () => {
          try {
            sessionStorage.setItem(INTRO_KEY, "1");
          } catch {
            // Storage may be disabled. Never block the hero.
          }
          onCompleteRef.current?.();
        },
      });
      if (!simplified) {
        exit.to([topBarRef.current, headingRef.current, bottomBarRef.current], {
          opacity: 0, y: -4, duration: 0.24, ease: "sine.inOut",
        }, 0.12);
        exit.to(panelsContainerRef.current, {
          opacity: 0, y: -8, duration: 0.32, ease: "sine.inOut",
        }, 0.24);
        exit.set(shutterLayerRef.current, { autoAlpha: 1 }, 0.21);
        exit.fromTo("[data-shutter-blade]", { scaleY: 0.72, opacity: 0 },
          { scaleY: 1, opacity: 0.72, duration: 0.26, stagger: 0.009, ease: "sine.inOut" }, 0.21);
        exit.to("[data-shutter-blade]", {
          yPercent: -102, duration: 0.37, stagger: { each: 0.016, from: "center" },
          ease: "sine.inOut",
        }, 0.45);
      }
      exit.to(root, { opacity: 0, duration: simplified ? 0.16 : 0.47, ease: "sine.inOut" },
        simplified ? 0 : 0.4);
    }, rootRef);
    return () => ctx.revert();
  }, [canExit, simplified]);

  const formattedPercent = String(displayProgress).padStart(2, "0");
  const formattedAssetsReady = `${String(loadedCount).padStart(2, "0")} / ${String(totalCount).padStart(2, "0")}`;
  const statusMessage = getStatusMessage(displayProgress);
  return (
    <div
      ref={rootRef}
      role="region"
      data-simplified={simplified}
      aria-label="Portfolio preloader"
      className="intro-stage fixed inset-0 z-[var(--z-preloader)] flex flex-col justify-between overflow-y-auto bg-deep-black px-5 py-5 text-off-white select-none sm:px-8 sm:py-7 md:px-12 md:py-9"
    >
      {/* 1. Top Branding + Subtle Skip Intro */}
      <header
        ref={topBarRef}
        className="relative z-10 flex min-h-10 items-center justify-between"
      >
        <div className="font-display text-base font-semibold tracking-tight text-off-white sm:text-lg">
          SS<span className="text-champagne-gold">.</span>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <div className={simplified || canExit ? "invisible" : undefined}>
            <button
              type="button"
              onClick={() => setSkipped(true)}
              aria-label="Skip preloader intro"
              className="cursor-pointer font-sans text-[length:var(--type-control)] min-h-10 font-medium tracking-[0.01em] text-metallic-grey transition-colors hover:text-warm-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-champagne-gold"
            >
              Skip intro ↗
            </button>
          </div>
          <div className="font-mono text-[clamp(11px,0.85vw,12px)] tracking-[0.035em] text-metallic-grey uppercase">
            PORTFOLIO / 2026
          </div>
        </div>
      </header>

      {/* 2 & 3. Center Composition: Heading + Metallic Accordion Panels */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-center py-4 md:py-6">
        {/* Centred Heading & Supporting Text */}
        <div ref={headingRef} className="intro-heading mb-5 text-center md:mb-7">
          {isComplete ? (
            <h1 className="font-display text-[clamp(20px,2.3vw,36px)] leading-tight font-medium tracking-tight text-warm-gold uppercase">
              EXPERIENCE READY
            </h1>
          ) : (
            <h1 className="font-display text-[clamp(20px,2.3vw,36px)] leading-tight font-medium tracking-tight text-off-white">
              <span className="text-metallic-grey line-through decoration-champagne-gold/70 decoration-[1.5px]">
                Loading.
              </span>{" "}
              <span>A few more things.</span>
            </h1>
          )}

          <p className="mt-1.5 font-sans text-[clamp(14px,1vw,16px)] text-metallic-grey"
          >
            Preparing your digital experience.
          </p>
        </div>

        {/* Six Horizontal Metallic Accordion Panels (Desktop/Tablet) / Compact Stack (Mobile) */}
        <div
          ref={panelsContainerRef}
          style={{ "--rest": activeIndex } as React.CSSProperties}
          className="intro-panels flex w-full flex-col md:flex-row"
        >
          {CATEGORIES.map((category, idx) => {
            const isActive = activeIndex === idx;
            const Icon = category.icon;

            return (
              <div
                key={category.index}
                data-accordion-panel
                style={{ "--index": idx } as React.CSSProperties}
                data-active={isActive ? "true" : "false"}
                className="metallic-panel flex min-h-0 min-w-0"
              >
                {/* Animated specular light sweep */}
                <div className="metallic-sweep" aria-hidden="true" />

                {/* Expanded Panel Content */}
                <div
                  aria-hidden={!isActive}
                  className="panel-copy absolute inset-0 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex items-center text-warm-gold">
                        <Icon className="size-5 stroke-[1.6]" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.035em] text-champagne-gold">
                        {category.index}
                      </span>
                    </div>
                    <span className="hidden font-mono text-[clamp(11px,0.85vw,12px)] tracking-[0.035em] text-metallic-grey uppercase sm:inline-block">
                      {category.statusTag}
                    </span>
                  </div>

                  <div className="max-w-md">
                    <h2 className="font-display text-[clamp(25px,3.1vw,46px)] leading-[1.15] font-medium tracking-[-0.015em] text-off-white">
                      {category.title}
                    </h2>
                    <p className="mt-1 text-[clamp(14px,1.1vw,17px)] leading-[1.4] text-off-white/75">
                      {category.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5 font-mono text-[clamp(11px,0.85vw,12px)] tracking-[0.035em] text-metallic-grey uppercase">
                    <span>SECTOR // {category.index}</span>
                    <span className="text-champagne-gold">ACTIVE</span>
                  </div>
                </div>

                {/* Collapsed Panel Content — Mobile horizontal bar */}
                <div
                  className={cn(
                    "panel-rail relative z-10 flex w-full items-center justify-between px-4 md:hidden",
                    "transition-opacity duration-100",
                    isActive ? "pointer-events-none opacity-0" : "opacity-100"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[clamp(11px,0.85vw,12px)] tracking-[0.035em] text-metallic-grey">
                      {category.index}
                    </span>
                    <Icon
                      className="h-3.5 w-3.5 text-metallic-grey stroke-[1.6]"
                      aria-hidden="true"
                    />
                    <span className="font-sans text-sm font-medium tracking-normal text-off-white/80">
                      {category.title}
                    </span>
                  </div>
                  <span className="h-1 w-1 rounded-full bg-metallic-grey/50" />
                </div>

                {/* Collapsed Panel Content — Desktop/Tablet vertical rotated label */}
                <div
                  className={cn(
                    "panel-rail relative z-10 hidden h-full w-full flex-col items-center justify-between py-5 md:flex",
                    "transition-opacity duration-100",
                    isActive ? "pointer-events-none opacity-0" : "opacity-100"
                  )}
                >
                  <span className="font-mono text-[clamp(11px,0.85vw,12px)] tracking-[0.035em] text-metallic-grey">
                    {category.index}
                  </span>

                  <span className="vertical-panel-label font-sans text-[clamp(14px,1.1vw,17px)] font-medium tracking-normal text-off-white/80">
                    {category.title}
                  </span>

                  <Icon
                    className="h-3.5 w-3.5 text-metallic-grey/80 stroke-[1.6]"
                    aria-hidden="true"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Bottom Asset-Loading Interface (No waves/fabric — clean segmented system) */}
      <footer
        ref={bottomBarRef}
        className="relative z-10 mx-auto w-full max-w-[1160px]"
      >
        {/* Status + Large Right-Aligned Percentage */}
        <div className="mb-3 flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 font-mono text-[clamp(11px,0.85vw,12px)] tracking-[0.035em] text-champagne-gold uppercase">
              <ArrowDownToLine
                className="size-3.5 stroke-[1.6]"
                aria-hidden="true"
              />
              <span>INITIALISING EXPERIENCE</span>
            </div>
            <p className="font-sans font-normal text-sm text-off-white/85">
              {statusMessage}
            </p>
          </div>

          <div className="w-[4ch] shrink-0 text-right font-mono text-[clamp(28px,3.3vw,48px)] leading-none font-medium tracking-[-0.045em] tabular-nums text-off-white">
            {formattedPercent}
            <span className="ml-0.5 text-[0.58em] text-champagne-gold">%</span>
          </div>
        </div>

        {/* 40-Segment Horizontal Progress Bar */}
        <div
          aria-label="Loading experience"
          role="progressbar"
          aria-valuenow={displayProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="grid w-full grid-cols-40 gap-[2px] sm:gap-[3px]"
        >
          {Array.from({ length: SEGMENT_COUNT }, (_, i) => (
            <div key={i} className="intro-segment" data-lit={i < activeSegments} />
          ))}
        </div>

        {/* Technical Loading Metadata */}
        <div className="mt-2.5 flex items-center justify-between font-mono text-[clamp(11px,0.85vw,12px)] tracking-[0.035em] text-metallic-grey uppercase">
          <span>ASSETS READY: {formattedAssetsReady}</span>
          <span className={cn(isComplete && "text-warm-gold")}>
            {isComplete ? "COMPLETE" : "PLEASE WAIT..."}
          </span>
        </div>
      </footer>

      {/* 5. Full-Height Vertical Cinematic Shutter Layer (for final reveal) */}
      <div
        ref={shutterLayerRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed inset-0 z-30 grid grid-cols-6 gap-1 bg-transparent"
      >
        {CATEGORIES.map((category) => (
          <div
            key={`shutter-${category.index}`}
            data-shutter-blade
            className="metallic-panel h-full w-full origin-center rounded-none border-y-0"
          />
        ))}
      </div>
    </div>
  );
}
