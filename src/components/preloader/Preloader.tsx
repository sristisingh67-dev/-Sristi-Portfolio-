"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
  onComplete?: () => void;
  essentialImages?: string[];
}

export function Preloader({ onComplete, essentialImages }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const supportingRef = useRef<HTMLParagraphElement>(null);
  const panelsContainerRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const shutterLayerRef = useRef<HTMLDivElement>(null);

  const masterTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const mountTimeRef = useRef<number>(0);
  const hasStartedExitRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Independent State 1: Essential assets readiness (never falsified)
  const { loadedCount, totalCount, isAssetsReady } = useAssetLoader({
    essentialImages,
    maxWaitMs: 9500,
    perAssetTimeoutMs: 3000,
  });

  // Independent State 2 & 3: Cinematic intro completion & Exit animation completion
  const [cinematicIntroComplete, setCinematicIntroComplete] = useState<boolean>(false);
  const [exitComplete, setExitComplete] = useState<boolean>(false);

  // Visual presentation state (-1 = all panels collapsed during 1s-2s entrance)
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [progress, setProgress] = useState<number>(0);
  const [isSkipped, setIsSkipped] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Lock background scrolling while preloader is active
  useEffect(() => {
    if (exitComplete) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [exitComplete]);

  // Master 8.0s Intro + Accordion GSAP Timeline (0.0s -> 8.0s)
  // Followed by 0.3s ready illumination + 0.7s shutter exit = ~9.0s total
  useEffect(() => {
    if (exitComplete || isSkipped) return;
    const root = rootRef.current;
    if (!root) return;

    mountTimeRef.current = performance.now();

    if (prefersReducedMotion) {
      const initTimer = window.setTimeout(() => {
        setActiveIndex(0);
        setProgress(95);
      }, 20);
      const completeTimer = window.setTimeout(() => {
        setCinematicIntroComplete(true);
      }, 1000);
      return () => {
        window.clearTimeout(initTimer);
        window.clearTimeout(completeTimer);
      };
    }

    const ctx = gsap.context(() => {
      const panelEls = gsap.utils.toArray<HTMLElement>("[data-accordion-panel]");
      const progressProxy = { value: 0 };

      const masterTl = gsap.timeline({
        onComplete: () => {
          setCinematicIntroComplete(true);
          if (process.env.NODE_ENV === "development") {
            console.info(
              `[Preloader] Intro timeline complete | masterTl.duration=${masterTl.duration().toFixed(2)}s | elapsed=${(performance.now() - mountTimeRef.current).toFixed(0)}ms`
            );
          }
        },
      });

      masterTl.timeScale(1);
      masterTimelineRef.current = masterTl;

      // 0.0s - 1.0s: Slowly reveal branding, heading, supporting text, and loading bar
      masterTl.fromTo(
        [topBarRef.current, headingRef.current, bottomBarRef.current],
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.84,
          stagger: 0.08,
          ease: "power3.out",
        },
        0
      );

      // 1.0s - 2.0s: Reveal all six metallic accordion panels with staggered movement
      masterTl.fromTo(
        panelEls,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
        },
        1.0
      );

      // 1.0s - 8.0s: Gradual loading percentage & segmented bar sweep (0% -> 99%)
      masterTl.to(
        progressProxy,
        {
          value: 99,
          duration: 7.0,
          ease: "power1.inOut",
          onUpdate: () => {
            setProgress(Math.round(progressProxy.value));
          },
        },
        1.0
      );

      // 2.0s - 8.0s: Sequential panel expansion (1.0s per panel: ~0.35s expand + ~0.65s hold)
      CATEGORIES.forEach((_, idx) => {
        const positionSec = 2.0 + idx * 1.0;
        masterTl.call(
          () => {
            setActiveIndex(idx);
            const targetSweep = panelEls[idx]?.querySelector(".metallic-sweep");
            if (targetSweep) {
              gsap.fromTo(
                targetSweep,
                { xPercent: -120, opacity: 0.85 },
                {
                  xPercent: 130,
                  opacity: 0,
                  duration: 1.15,
                  ease: "power2.inOut",
                  overwrite: "auto",
                }
              );
            }
          },
          [],
          positionSec
        );
      });

      // Anchor master timeline end explicitly at 8.0s
      masterTl.to({}, { duration: 0.01 }, 7.99);
    }, root);

    return () => {
      masterTimelineRef.current = null;
      ctx.revert();
    };
  }, [exitComplete, isSkipped, prefersReducedMotion]);

  const handleSkipIntro = () => {
    if (hasStartedExitRef.current || exitComplete) return;
    masterTimelineRef.current?.kill();
    setProgress(100);
    setIsSkipped(true);
  };

  // Exit Gate: Wait until BOTH cinematicIntroComplete AND isAssetsReady (or explicit skip)
  const shouldStartExit = isSkipped || (cinematicIntroComplete && isAssetsReady);

  useEffect(() => {
    if (!shouldStartExit || hasStartedExitRef.current || exitComplete) return;

    hasStartedExitRef.current = true;

    const root = rootRef.current;
    if (!root) return;

    const finishPreloader = () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      if (process.env.NODE_ENV === "development") {
        const totalMs = performance.now() - mountTimeRef.current;
        console.info(
          `[Preloader] Removed from DOM | totalElapsed=${totalMs.toFixed(0)}ms (${(totalMs / 1000).toFixed(2)}s) | skipped=${isSkipped} | reducedMotion=${prefersReducedMotion}`
        );
      }
      setExitComplete(true);
      onCompleteRef.current?.();
    };

    if (prefersReducedMotion) {
      const ctx = gsap.context(() => {
        gsap.to(root, {
          opacity: 0,
          duration: 0.45,
          ease: "power2.out",
          onComplete: finishPreloader,
        });
      }, root);
      return () => ctx.revert();
    }

    const ctx = gsap.context(() => {
      const shutters = gsap.utils.toArray<HTMLElement>("[data-shutter-blade]");
      const exitTl = gsap.timeline({
        onComplete: finishPreloader,
      });

      exitTl.timeScale(1);

      // 8.0s - 8.3s (0.3s): Display 100% & EXPERIENCE READY, briefly illuminate bar
      const holdStep = isSkipped ? 0.08 : 0.15;
      exitTl
        .to(
          progressBarRef.current,
          {
            filter: "brightness(1.3)",
            duration: holdStep,
            ease: "power2.inOut",
          },
          0
        )
        .to(
          progressBarRef.current,
          {
            filter: "brightness(1)",
            duration: holdStep,
            ease: "power2.inOut",
          },
          holdStep
        );

      // 8.3s - 9.0s (0.7s): Cinematic shutter transition revealing homepage
      const shutterStart = holdStep * 2;

      exitTl.to(
        [
          supportingRef.current,
          topBarRef.current,
          bottomBarRef.current,
          headingRef.current,
        ],
        {
          opacity: 0,
          y: -8,
          duration: 0.22,
          stagger: 0.015,
          ease: "power2.inOut",
        },
        shutterStart
      );

      exitTl.set(shutterLayerRef.current, { autoAlpha: 1 }, shutterStart + 0.04);
      exitTl.fromTo(
        shutters,
        { scaleY: 0.35, opacity: 0 },
        {
          scaleY: 1,
          opacity: 1,
          duration: 0.2,
          stagger: 0.012,
          ease: "power3.inOut",
        },
        shutterStart + 0.04
      );

      exitTl.set(panelsContainerRef.current, { opacity: 0 }, shutterStart + 0.22);

      exitTl.to(
        shutters,
        {
          yPercent: -105,
          duration: 0.42,
          stagger: { each: 0.025, from: "center" },
          ease: "power3.inOut",
        },
        shutterStart + 0.22
      );

      exitTl.to(
        root,
        {
          autoAlpha: 0,
          duration: 0.1,
          ease: "none",
        },
        shutterStart + 0.6
      );
    }, root);

    return () => ctx.revert();
  }, [shouldStartExit, exitComplete, isSkipped, prefersReducedMotion]);

  const displayProgress = shouldStartExit ? 100 : progress;

  const activeSegments = useMemo(() => {
    return Math.round((displayProgress / 100) * SEGMENT_COUNT);
  }, [displayProgress]);

  const formattedPercent = String(displayProgress).padStart(2, "0");
  const formattedAssetsReady = `${String(loadedCount).padStart(2, "0")} / ${String(totalCount).padStart(2, "0")}`;
  const statusMessage = getStatusMessage(displayProgress);
  const isComplete = shouldStartExit;

  if (exitComplete) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Portfolio preloader"
      className="fixed inset-0 z-[var(--z-preloader)] flex flex-col justify-between overflow-hidden bg-deep-black px-5 py-5 text-off-white select-none sm:px-8 sm:py-7 md:px-12 md:py-9"
    >
      {/* 1. Top Branding + Subtle Skip Intro */}
      <header
        ref={topBarRef}
        className="relative z-10 flex items-center justify-between opacity-0"
      >
        <div className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight text-off-white sm:text-lg">
          SS<span className="text-champagne-gold">.</span>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          {!isComplete && (
            <button
              type="button"
              onClick={handleSkipIntro}
              aria-label="Skip preloader intro"
              className="cursor-pointer font-mono text-[10px] tracking-[0.2em] text-metallic-grey uppercase transition-colors hover:text-warm-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-champagne-gold sm:text-[11px]"
            >
              SKIP INTRO
            </button>
          )}
          <div className="font-mono text-[10px] tracking-[0.22em] text-metallic-grey uppercase sm:text-[11px]">
            PORTFOLIO / 2026
          </div>
        </div>
      </header>

      {/* 2 & 3. Center Composition: Heading + Metallic Accordion Panels */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center py-4 md:py-6">
        {/* Centred Heading & Supporting Text */}
        <div ref={headingRef} className="mb-5 text-center opacity-0 md:mb-7">
          {isComplete ? (
            <h1 className="font-[family-name:var(--font-display)] text-lg font-medium tracking-[0.24em] text-warm-gold uppercase sm:text-xl md:text-2xl">
              EXPERIENCE READY
            </h1>
          ) : (
            <h1 className="font-[family-name:var(--font-display)] text-lg font-medium tracking-tight text-off-white sm:text-xl md:text-2xl">
              <span className="text-metallic-grey line-through decoration-champagne-gold/70 decoration-[1.5px]">
                Loading.
              </span>{" "}
              <span>A few more things.</span>
            </h1>
          )}

          <p
            ref={supportingRef}
            className="mt-1.5 font-sans text-xs tracking-wide text-metallic-grey sm:text-sm"
          >
            Preparing your digital experience.
          </p>
        </div>

        {/* Six Horizontal Metallic Accordion Panels (Desktop/Tablet) / Compact Stack (Mobile) */}
        <div
          ref={panelsContainerRef}
          className="flex h-[340px] w-full flex-col gap-2 md:h-[290px] md:flex-row md:gap-2.5 lg:h-[330px] lg:gap-3"
        >
          {CATEGORIES.map((category, idx) => {
            const isActive = activeIndex === idx;
            const Icon = category.icon;

            return (
              <div
                key={category.index}
                data-accordion-panel
                data-active={isActive ? "true" : "false"}
                className={cn(
                  "metallic-panel opacity-0 transition-[flex-grow] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                  "flex min-h-0 min-w-0",
                  isActive
                    ? "flex-[4.2] md:flex-[5.4]"
                    : "flex-[1] md:flex-[0.75]"
                )}
              >
                {/* Animated specular light sweep */}
                <div className="metallic-sweep" aria-hidden="true" />

                {/* Expanded Panel Content */}
                <div
                  className={cn(
                    "absolute inset-0 flex flex-col justify-between p-4 sm:p-5 md:p-6 lg:p-7",
                    "transition-opacity",
                    isActive
                      ? "opacity-100 delay-150 duration-300"
                      : "pointer-events-none opacity-0 duration-100"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-champagne-gold/30 bg-charcoal/60 text-warm-gold">
                        <Icon className="h-4 w-4 stroke-[1.6]" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.18em] text-champagne-gold">
                        {category.index}
                      </span>
                    </div>
                    <span className="hidden font-mono text-[10px] tracking-[0.18em] text-metallic-grey uppercase sm:inline-block">
                      {category.statusTag}
                    </span>
                  </div>

                  <div className="max-w-md">
                    <h2 className="font-[family-name:var(--font-display)] text-xl font-medium tracking-tight text-off-white sm:text-2xl lg:text-[26px]">
                      {category.title}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-metallic-grey sm:text-sm">
                      {category.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5 font-mono text-[10px] tracking-[0.16em] text-metallic-grey uppercase">
                    <span>SECTOR // {category.index}</span>
                    <span className="text-champagne-gold">ACTIVE</span>
                  </div>
                </div>

                {/* Collapsed Panel Content — Mobile horizontal bar */}
                <div
                  className={cn(
                    "relative z-10 flex w-full items-center justify-between px-4 md:hidden",
                    "transition-opacity duration-200",
                    isActive ? "pointer-events-none opacity-0" : "opacity-100"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[10px] tracking-[0.16em] text-metallic-grey">
                      {category.index}
                    </span>
                    <Icon
                      className="h-3.5 w-3.5 text-metallic-grey stroke-[1.6]"
                      aria-hidden="true"
                    />
                    <span className="font-[family-name:var(--font-display)] text-xs font-medium tracking-wide text-off-white/80">
                      {category.title}
                    </span>
                  </div>
                  <span className="h-1 w-1 rounded-full bg-metallic-grey/50" />
                </div>

                {/* Collapsed Panel Content — Desktop/Tablet vertical rotated label */}
                <div
                  className={cn(
                    "relative z-10 hidden h-full w-full flex-col items-center justify-between py-5 md:flex",
                    "transition-opacity duration-200",
                    isActive ? "pointer-events-none opacity-0" : "opacity-100"
                  )}
                >
                  <span className="font-mono text-[10px] tracking-[0.16em] text-metallic-grey">
                    {category.index}
                  </span>

                  <span className="vertical-panel-label font-[family-name:var(--font-display)] text-xs font-medium tracking-[0.16em] text-off-white/75 uppercase">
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
        className="relative z-10 mx-auto w-full max-w-[1280px] opacity-0"
      >
        {/* Status + Large Right-Aligned Percentage */}
        <div className="mb-3 flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-champagne-gold uppercase sm:text-[11px]">
              <ArrowDownToLine
                className={cn(
                  "h-3.5 w-3.5 stroke-[1.8]",
                  !isComplete && !prefersReducedMotion && "animate-bounce"
                )}
                aria-hidden="true"
              />
              <span>INITIALISING EXPERIENCE</span>
            </div>
            <p className="font-mono text-xs text-off-white/85 sm:text-sm">
              {statusMessage}
            </p>
          </div>

          <div className="font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight tabular-nums text-off-white sm:text-4xl md:text-5xl">
            {formattedPercent}
            <span className="ml-0.5 text-lg text-champagne-gold sm:text-2xl">%</span>
          </div>
        </div>

        {/* 40-Segment Horizontal Progress Bar */}
        <div
          ref={progressBarRef}
          role="progressbar"
          aria-valuenow={displayProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="grid w-full grid-cols-40 gap-[2px] sm:gap-[3px]"
        >
          {Array.from({ length: SEGMENT_COUNT }).map((_, i) => {
            const isCompleted = i < activeSegments;
            const isCurrent = i === activeSegments - 1 && displayProgress > 0 && displayProgress < 100;

            return (
              <div
                key={i}
                className={cn(
                  "h-2.5 rounded-[1px] transition-colors duration-200 sm:h-3",
                  isCurrent
                    ? "segment-active bg-warm-gold"
                    : isCompleted
                      ? "bg-champagne-gold"
                      : "bg-charcoal"
                )}
              />
            );
          })}
        </div>

        {/* Technical Loading Metadata */}
        <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-metallic-grey uppercase sm:text-[11px]">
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
