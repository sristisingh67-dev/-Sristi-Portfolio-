"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import { Navbar } from "@/components/navigation/Navbar";
import { getCoverImageGeometry, mapImageBounds } from "@/lib/image-geometry";
import { CinematicStage, type DiveDirection } from "@/components/laptop/CinematicStage";
import { AnimatedRoles } from "./AnimatedRoles";
import { DeveloperCard } from "./DeveloperCard";
import { HeroContent } from "./HeroContent";
import { HeroTypography } from "./HeroTypography";
import { ScrollIndicator } from "./ScrollIndicator";
import "./hero.css";

export interface HeroProps {
  /** Signals that the preloader shutter transition has finished. */
  isPreloaderComplete: boolean;
}

export function Hero({ isPreloaderComplete }: HeroProps) {
  const heroStageRef = useRef<HTMLElement>(null);
  const talkButtonRef = useRef<HTMLAnchorElement>(null);
  const mediaLayerRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLImageElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const rolesRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLButtonElement>(null);
  const uiLayerRef = useRef<HTMLDivElement>(null);
  const diveRequestRef = useRef<((direction: DiveDirection) => void) | null>(null);

  const [isNavVisible, setIsNavVisible] = useState(false);
  const [isCardDropped, setIsCardDropped] = useState(false);
  const [isHeroActive, setIsHeroActive] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const requestDive = useCallback(() => diveRequestRef.current?.("forward"), []);
  const reportDiveUnavailable = useCallback(() => {
    setActionNotice("Cinematic dive media is not available yet. Add dive.mp4 or extracted frames; add laptop-only.png for the final stage.");
  }, []);

  useLayoutEffect(() => {
    const stage = heroStageRef.current;
    const image = heroImageRef.current;
    if (!stage || !image) return;

    const parsePosition = (value: string, fallback: number) => {
      const token = value.trim().split(/\s+/)[0];
      if (token === "left" || token === "top") return 0;
      if (token === "right" || token === "bottom") return 1;
      if (token === "center") return 0.5;
      const percent = Number.parseFloat(token);
      return token.endsWith("%") && Number.isFinite(percent)
        ? percent / 100
        : fallback;
    };

    const updateGeometry = () => {
      const stageRect = stage.getBoundingClientRect();
      const sourceWidth = image.naturalWidth || 1670;
      const sourceHeight = image.naturalHeight || 942;
      if (!stageRect.width || !stageRect.height || !sourceWidth || !sourceHeight) {
        return;
      }

      const position = getComputedStyle(image).objectPosition.split(/\s+/);
      const geometry = getCoverImageGeometry(
        { width: stageRect.width, height: stageRect.height },
        { width: sourceWidth, height: sourceHeight },
        {
          x: parsePosition(position[0] ?? "50%", 0.5),
          y: parsePosition(position[1] ?? "50%", 0.5),
        }
      );

      // Portrait and laptop reference bounds are normalized in the untouched source image.
      const hair = mapImageBounds(
        { left: 750 / 1670, top: 105 / 942, right: 1150 / 1670, bottom: 520 / 942 },
        geometry
      );
      const laptop = mapImageBounds(
        { left: 1000 / 1670, top: 455 / 942, right: 1405 / 1670, bottom: 700 / 942 },
        geometry
      );

      stage.style.setProperty("--hero-image-left", `${geometry.offsetX}px`);
      stage.style.setProperty("--hero-image-top", `${geometry.offsetY}px`);
      stage.style.setProperty("--hero-image-width", `${geometry.width}px`);
      stage.style.setProperty("--hero-image-height", `${geometry.height}px`);
      stage.style.setProperty("--hero-hair-left", `${hair.left}px`);
      stage.style.setProperty("--hero-hair-right", `${hair.right}px`);
      stage.style.setProperty("--hero-hair-top", `${hair.top}px`);
      stage.style.setProperty("--hero-laptop-left", `${laptop.left}px`);
      stage.style.setProperty("--hero-laptop-right", `${laptop.right}px`);
      stage.style.setProperty("--hero-laptop-top", `${laptop.top}px`);
      stage.style.setProperty("--hero-laptop-bottom", `${laptop.bottom}px`);
      if (stageRect.width >= 768) {
        const uiLeft = uiLayerRef.current?.getBoundingClientRect().left ?? 0;
        const contentLeft = uiLeft + 48;
        const contentSafeWidth = Math.max(180, hair.left - contentLeft - 24);
        stage.style.setProperty(
          "--hero-content-safe-width",
          `${Math.min(440, contentSafeWidth)}px`
        );
      }
      stage.dispatchEvent(new Event("hero:geometry"));
    };

    updateGeometry();
    const observer = new ResizeObserver(updateGeometry);
    observer.observe(stage);
    observer.observe(image);
    image.addEventListener("load", updateGeometry);
    return () => {
      observer.disconnect();
      image.removeEventListener("load", updateGeometry);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!actionNotice) return;
    const timer = window.setTimeout(() => setActionNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [actionNotice]);

  // Coordinated Preloader-to-Hero entrance sequence
  useEffect(() => {
    if (!isPreloaderComplete) return;
    const stage = heroStageRef.current;
    if (!stage) return;

    if (prefersReducedMotion) {
      const ctx = gsap.context(() => {
        gsap.set(
          [
            heroImageRef.current,
            wordmarkRef.current,
            rolesRef.current,
            introRef.current,
            ctaRef.current,
            scrollRef.current,
          ],
          { opacity: 1, scale: 1, y: 0 }
        );
      }, stage);

      const timer = window.setTimeout(() => {
        setIsNavVisible(true);
        setIsHeroActive(true);
        setIsCardDropped(true);
      }, 20);

      return () => {
        window.clearTimeout(timer);
        ctx.revert();
      };
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // 0.0s - 0.5s: Subtle scale transition (1.04 -> 1) on original hero image
      tl.fromTo(
        heroImageRef.current,
        { scale: 1.04, opacity: 0.75 },
        { scale: 1, opacity: 1, duration: 0.5, ease: "power3.out" },
        0
      );

      // 0.2s - 0.9s: Reveal oversized ghost wordmark
      tl.fromTo(
        wordmarkRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
        0.2
      );

      // 0.4s - 1.0s: Fade in navigation
      tl.call(() => setIsNavVisible(true), [], 0.4);

      // 0.5s - 1.4s: Reveal handwritten role and introductory content
      tl.call(() => setIsHeroActive(true), [], 0.5);
      tl.fromTo(
        [rolesRef.current, introRef.current],
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
        },
        0.5
      );

      // Begin the attached lanyard drop after the 0.5s navbar reveal window.
      tl.call(() => setIsCardDropped(true), [], 0.5);

      // 1.2s - 1.8s: Reveal CTA buttons
      tl.fromTo(
        ctaRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
        1.2
      );

      // 1.5s - 2.0s: Reveal scroll indicator
      tl.fromTo(
        scrollRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
        1.5
      );
    }, stage);

    return () => ctx.revert();
  }, [isPreloaderComplete, prefersReducedMotion]);

  return (
    <section
      id="hero"
      ref={heroStageRef}
      data-hero-stage
      aria-label="Sristi Singh Hero"
      className="hero-stage relative h-[100svh] min-h-[100svh] w-full overflow-hidden bg-deep-black text-off-white"
    >
      {/* Layer 1: Original Full-Screen 16:9 Hero Image (geometry preserved for future dive) */}
      <div
        ref={mediaLayerRef}
        data-hero-media-layer
        className="hero-media-layer absolute inset-0 z-10 h-full w-full overflow-hidden"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={heroImageRef}
          src="/assets/hero/hero-portrait.jpg"
          alt="Sristi Singh holding a silver laptop beside her studio desk and coding monitor"
          className="absolute inset-0 h-full w-full object-cover object-[64%_18%] opacity-75 md:object-center"
        />

        {/* Subtle editorial scrims for left-side text legibility without obscuring face */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep-black/85 via-deep-black/25 to-deep-black/35 md:bg-gradient-to-r md:from-deep-black/70 md:via-deep-black/15 md:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-deep-black/90 via-deep-black/45 to-transparent"
        />
      </div>

      {/* Layer 2: Oversized Ghost Wordmark */}
      <HeroTypography ref={wordmarkRef} />

      {/* Lightweight Non-Interactive Film Grain */}
      <div
        aria-hidden="true"
        className="hero-grain pointer-events-none absolute inset-0 z-35"
      />

      {/* Layer 4: Navigation, Interactive Hero Content & Developer Card */}
      <Navbar visible={isNavVisible} talkButtonRef={talkButtonRef} />

      <div
        ref={uiLayerRef}
        data-hero-ui-layer
        className="hero-ui-layer relative z-40 mx-auto h-full w-full max-w-[1440px] px-5 sm:px-8 md:px-12"
      >
        {/* Handwritten roles sit below the wordmark in left-side negative space. */}
        <div className="hero-role-position absolute top-[45%] left-5 sm:left-8 md:left-12">
          <AnimatedRoles
            ref={rolesRef}
            active={isHeroActive}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>

        {/* Professional Introduction & Compact CTAs in lower-left negative space */}
        <div className="hero-intro-position absolute right-5 bottom-16 left-5 sm:right-auto sm:bottom-20 sm:left-8 md:bottom-14 md:left-12">
          <HeroContent
            introRef={introRef}
            ctaRef={ctaRef}
            onActionNotice={setActionNotice}
            onStartDive={requestDive}
          />
        </div>

        {/* Physical-style Suspended Developer ID Card (Desktop & Tablet) */}
        <DeveloperCard
          anchorRef={talkButtonRef}
          isDropped={isCardDropped}
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* Bottom-Centre Scroll Indicator */}
        <ScrollIndicator ref={scrollRef} onActivate={requestDive} />
      </div>

      <CinematicStage
        stageRef={heroStageRef}
        heroImageRef={heroImageRef}
        requestRef={diveRequestRef}
        enabled={isPreloaderComplete}
        onUnavailable={reportDiveUnavailable}
      />

      {/* Non-intrusive notice for unimplemented sections */}
      <AnimatePresence>
        {actionNotice && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none fixed bottom-20 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-[4px] border border-champagne-gold/35 bg-deep-black/92 px-4 py-2 text-center font-mono text-[10px] tracking-[0.14em] text-champagne-gold uppercase sm:text-[11px]"
          >
            {actionNotice}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
