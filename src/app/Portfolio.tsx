"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Preloader } from "@/components/preloader/Preloader";
import { Hero } from "@/components/hero/Hero";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { ProjectProvider } from "@/components/ProjectSelection";
import { AboutSection } from "@/components/about/AboutSection";

import { ContactSection } from "@/components/contact/ContactSection";

const IS_DEV = process.env.NODE_ENV === "development";
const HERO_ESSENTIAL_IMAGES = [
  "/assets/hero/hero-portrait.jpg",
  "/assets/hero/id-photo.webp",
];

export default function Portfolio({ initialWork }: { initialWork?: number }) {
  const [preloaderRunId, setPreloaderRunId] = useState(0);
  const [isPreloaderDone, setIsPreloaderDone] = useState(initialWork !== undefined);

  const handleReplay = () => {
    setIsPreloaderDone(false);
    setPreloaderRunId((prev) => prev + 1);
  };

  return (
    <main className="relative min-h-[100svh] bg-deep-black text-off-white">
      {(initialWork === undefined || preloaderRunId > 0) && <Preloader
        key={preloaderRunId}
        essentialImages={HERO_ESSENTIAL_IMAGES}
        onComplete={() => setIsPreloaderDone(true)}
      />}

      {/* Hero mounted underneath the preloader; entrance runs when preloader completes */}
      <ProjectProvider initialWork={initialWork}>
        <Hero isPreloaderComplete={isPreloaderDone} />
        <AboutSection />
        <SkillsSection />
      </ProjectProvider>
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
