"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";

export interface HeroContentProps {
  introRef?: React.Ref<HTMLDivElement>;
  ctaRef?: React.Ref<HTMLDivElement>;
  onActionNotice?: (message: string) => void;
}

export function HeroContent({
  introRef,
  ctaRef,
  onActionNotice,
}: HeroContentProps) {
  const handlePrimary = () => {
    const indicator = document.querySelector("#scroll-into-work");
    if (indicator) {
      indicator.scrollIntoView({ behavior: "smooth" });
    }
    onActionNotice?.("Project showcase & laptop dive will be connected in the next phase.");
  };

  const handleSecondary = () => {
    onActionNotice?.("Contact section will be implemented in an upcoming phase.");
  };

  return (
    <div className="max-w-[330px] sm:max-w-[400px] lg:max-w-[440px]">
      <div ref={introRef} className="opacity-0">
        <h1 className="font-[family-name:var(--font-display)] text-[clamp(1.2rem,2vw,1.65rem)] leading-[1.24] font-medium tracking-tight text-off-white">
          I&apos;m Sristi Singh, an Electrical and Computer Engineering student.
        </h1>
        <p className="mt-2.5 text-xs leading-relaxed text-off-white/75 sm:text-[13px] md:text-sm">
          Exploring software development, artificial intelligence and digital
          design, I build experiences at the intersection of technology and
          creativity.
        </p>
      </div>

      <div
        ref={ctaRef}
        data-hero-ctas
        className="mt-5 flex flex-wrap items-center gap-3"
      >
        <button
          type="button"
          onClick={handlePrimary}
          className="group inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[3px] bg-champagne-gold px-4 font-mono text-[11px] font-medium tracking-[0.12em] text-deep-black uppercase transition-colors duration-300 hover:bg-warm-gold"
        >
          <span>View My Work</span>
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={handleSecondary}
          className="inline-flex h-10 cursor-pointer items-center rounded-[3px] border border-champagne-gold/70 bg-deep-black/75 px-4 font-mono text-[11px] tracking-[0.12em] text-off-white uppercase transition-colors duration-300 hover:bg-charcoal hover:text-warm-gold"
        >
          Get In Touch
        </button>
      </div>
    </div>
  );
}
