"use client";

import { useLayoutEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RotateCcw } from "lucide-react";
import { Preloader } from "@/components/preloader/Preloader";
import { Hero } from "@/components/hero/Hero";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { ProjectProvider } from "@/components/ProjectSelection";
import { AboutSection } from "@/components/about/AboutSection";

import { ContactSection } from "@/components/contact/ContactSection";
import { JourneySection } from "@/components/journey/JourneySection";

const IS_DEV = process.env.NODE_ENV === "development";
const HERO_ESSENTIAL_IMAGES = [
  "/assets/hero/hero-portrait.jpg",
  "/assets/hero/id-photo.webp",
];

export default function Portfolio({ initialWork }: { initialWork?: number }) {
  const [preloaderRunId, setPreloaderRunId] = useState(0);
  const [isPreloaderDone, setIsPreloaderDone] = useState(initialWork !== undefined);

  useLayoutEffect(() => {
    const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (initialWork !== undefined || location.pathname !== "/" ||
        location.hash || entry?.type === "back_forward") return;

    // Chromium can restore once before hydration and again after pageshow.
    // ScrollTrigger reapplies its cached mode on refresh, so set both together.
    const previous = history.scrollRestoration;
    ScrollTrigger.clearScrollMemory("manual");
    if (window.scrollY !== 0) window.scrollTo({ top: 0, behavior: "instant" });

    let frame = 0;
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      window.removeEventListener("pageshow", afterShow);
      window.removeEventListener("pagehide", release);
      cancelAnimationFrame(frame);
      ScrollTrigger.clearScrollMemory(previous);
    };
    const afterShow = () => {
      // The browser applies persisted state after pageshow listeners return.
      frame = requestAnimationFrame(release);
    };
    if (document.readyState === "complete") afterShow();
    else window.addEventListener("pageshow", afterShow, { once: true });
    window.addEventListener("pagehide", release, { once: true });
    return release;
  }, [initialWork]);

  useLayoutEffect(() => {
    if (isPreloaderDone) ScrollTrigger.refresh();
  }, [isPreloaderDone]);

  const handleReplay = () => {
    setIsPreloaderDone(false);
    setPreloaderRunId((prev) => prev + 1);
  };

  return (
    <main className="relative min-h-[100svh] bg-deep-black text-off-white">
      {!isPreloaderDone && <Preloader
        key={preloaderRunId}
        replay={preloaderRunId > 0}
        essentialImages={HERO_ESSENTIAL_IMAGES}
        onComplete={() => setIsPreloaderDone(true)}
      />}

      {/* Hero mounted underneath the preloader; entrance runs when preloader completes */}
      <ProjectProvider initialWork={initialWork}>
        <Hero isPreloaderComplete={isPreloaderDone} />
        <AboutSection />
        <SkillsSection />
      </ProjectProvider>
      <JourneySection />
      <ContactSection />

      {/* Development-only replay trigger */}
      {IS_DEV && isPreloaderDone && (
        <button
          type="button"
          onClick={handleReplay}
          aria-label="Replay preloader"
          className="fixed right-4 bottom-4 z-50 inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-champagne-gold/30 bg-deep-black/80 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-off-white/80 uppercase backdrop-blur-sm transition-colors hover:border-warm-gold hover:text-warm-gold"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Replay</span>
        </button>
      )}
    </main>
  );
}
