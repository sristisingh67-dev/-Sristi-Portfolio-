"use client";

import { profile } from "@/data/profile";
import React from "react";
import { navigateSection } from "../navigation/sections";
import { ArrowUpRight } from "lucide-react";

export interface HeroContentProps {
  introRef?: React.Ref<HTMLDivElement>;
  ctaRef?: React.Ref<HTMLDivElement>;
  onStartDive?: () => void;
}

export function HeroContent({
  introRef,
  ctaRef,
  onStartDive,
}: HeroContentProps) {
  const handlePrimary = () => {
    onStartDive?.();
  };

  return (
    <div className="max-w-[330px] sm:max-w-[400px] lg:max-w-[440px]">
      <div ref={introRef} className="opacity-0">
        <h1 className="font-sans text-[clamp(1.3rem,1.85vw,1.75rem)] leading-[1.25] font-medium tracking-[-0.025em] text-off-white">
          I&apos;m {profile.name}, an {profile.degree} student at {profile.institution}.
        </h1>
        <p className="mt-2.5 text-[length:var(--type-body)] leading-[1.55] text-off-white/85">
          I build interactive event websites with React and study machine learning with Python, including clustering and image classification.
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
          className="group inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[3px] bg-champagne-gold px-4 font-sans font-semibold text-[length:var(--type-control)] tracking-[0.025em] text-deep-black uppercase transition-colors duration-300 hover:bg-warm-gold"
        >
          <span>View My Work</span>
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </button>

        <a
          href="#contact" onClick={navigateSection}
          className="inline-flex h-10 cursor-pointer items-center rounded-[3px] border border-champagne-gold/70 bg-deep-black/75 px-4 font-sans font-semibold text-[length:var(--type-control)] tracking-[0.025em] text-off-white uppercase transition-colors duration-300 hover:bg-charcoal hover:text-warm-gold"
        >
          Get In Touch
        </a>
      </div>
    </div>
  );
}
