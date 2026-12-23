"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Preloader } from "@/components/preloader/Preloader";

const IS_DEV = process.env.NODE_ENV === "development";

export default function HomePage() {
  const [preloaderRunId, setPreloaderRunId] = useState(0);
  const [isPreloaderDone, setIsPreloaderDone] = useState(false);

  const handleReplay = () => {
    setIsPreloaderDone(false);
    setPreloaderRunId((prev) => prev + 1);
  };

  return (
    <main className="relative min-h-screen bg-deep-black text-off-white">
      <Preloader
        key={preloaderRunId}
        onComplete={() => setIsPreloaderDone(true)}
      />

      {/* Temporary charcoal-black Hero placeholder — swap with <HeroSection /> in next phase */}
      <section
        aria-label="Hero placeholder"
        className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_35%,#242326_0%,#080809_70%)] px-6 text-center"
      >
        <p className="font-mono text-[11px] tracking-[0.24em] text-champagne-gold uppercase">
          {isPreloaderDone ? "Preloader Complete · Hero Ready" : "Initialising..."}
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight text-off-white sm:text-4xl">
          Sristi Singh
        </h1>
        <p className="mt-2 max-w-md text-sm text-metallic-grey">
          Temporary charcoal-black placeholder revealed after the cinematic preloader.
          Hero section will be implemented in the next phase.
        </p>

        {IS_DEV && (
          <button
            type="button"
            onClick={handleReplay}
            className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-[4px] border border-champagne-gold/35 bg-charcoal/60 px-4 py-2 font-mono text-xs tracking-wider text-off-white transition-colors hover:border-warm-gold hover:text-warm-gold"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>REPLAY PRELOADER</span>
          </button>
        )}
      </section>
    </main>
  );
}
