"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

export interface DeveloperCardProps {
  anchorRef: React.RefObject<HTMLAnchorElement | null>;
  isDropped: boolean;
  prefersReducedMotion?: boolean;
}

interface CardPosition {
  x: number;
  y: number;
  strapLength: number;
  scale: number;
  revealClip: number;
  visible: boolean;
}

const INITIAL_POSITION: CardPosition = {
  x: 0,
  y: 0,
  strapLength: 44,
  scale: 0.6,
  revealClip: 100,
  visible: false,
};

export function DeveloperCard({
  anchorRef,
  isDropped,
  prefersReducedMotion = false,
}: DeveloperCardProps) {
  const assemblyRef = useRef<HTMLDivElement>(null);
  const pendulumRef = useRef<HTMLDivElement>(null);
  const strapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const pointerSwingRef = useRef<((value: number) => void) | null>(null);
  const isSettledRef = useRef(false);
  const [position, setPosition] = useState(INITIAL_POSITION);

  const measurePosition = useCallback(() => {
    const button = anchorRef.current;
    const stage = assemblyRef.current?.closest<HTMLElement>("[data-hero-stage]");
    const card = cardRef.current;
    if (!stage || !card) return;
    if (!button) {
      setPosition((current) => current.visible ? { ...current, visible: false } : current);
      return;
    }

    const stageRect = stage.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;
    if (!buttonRect.width) {
      setPosition((current) => current.visible ? { ...current, visible: false } : current);
      return;
    }

    // Keep the decoration out of portrait/mobile compositions and short laptop frames.
    const canShow = stageRect.width >= 1024 && stageRect.height >= 680;
    if (!canShow) {
      setPosition((current) => current.visible ? { ...current, visible: false } : current);
      return;
    }

    const stageStyle = getComputedStyle(stage);
    const hairRight = Number.parseFloat(stageStyle.getPropertyValue("--hero-hair-right"));
    const laptopTop = Number.parseFloat(stageStyle.getPropertyValue("--hero-laptop-top"));
    const laptopLeft = Number.parseFloat(stageStyle.getPropertyValue("--hero-laptop-left"));
    const laptopRight = Number.parseFloat(stageStyle.getPropertyValue("--hero-laptop-right"));
    const clearance = Math.min(26, Math.max(14, stageRect.width * 0.014));
    const scale = stageRect.width >= 1920 ? 0.82 : stageRect.width >= 1440 ? 0.7 : stageRect.width >= 1200 ? 0.6 : 0.5;
    const pivotX = buttonRect.left + buttonRect.width / 2;
    const pivotY = buttonRect.bottom;
    const cardWidth = card.offsetWidth * scale;
    const cardHeight = card.offsetHeight * scale;
    const connectorHeight = 22 * scale;
    const name = stage.querySelector<HTMLElement>(".hero-ghost-wordmark-right");
    const nameBottom = name?.getBoundingClientRect().bottom ?? pivotY;
    const cardClearance = Math.min(42, Math.max(30, stageRect.width * 0.02));
    const minimumCardTop = nameBottom - stageRect.top + cardClearance;
    const minimumDrop = Math.max(
      18,
      minimumCardTop - (pivotY - stageRect.top) - connectorHeight
    );
    const viewportRoom = stageRect.height - pivotY - cardHeight - connectorHeight - clearance;
    const deskRoom = Number.isFinite(laptopTop)
      ? laptopTop - pivotY - cardHeight - connectorHeight - clearance
      : viewportRoom;
    const maximumDrop = Math.min(viewportRoom, deskRoom);
    const desiredDrop = Math.max(
      stageRect.width < 1200 ? 112 : 145,
      minimumDrop
    );
    // The strap is scaled with the card assembly, so convert its viewport drop distance to local units.
    const strapLength = Math.max(0, Math.min(desiredDrop, maximumDrop)) / scale;
    const revealClip = Math.max(
      0,
      Math.min(100, (minimumDrop / Math.max(cardHeight, 1)) * 100)
    );
    const fitsViewportX = pivotX - cardWidth / 2 >= 12 && pivotX + cardWidth / 2 <= stageRect.width - 12;
    const clearsHead = !Number.isFinite(hairRight) || pivotX - 11 * scale > hairRight + 10;
    const cardTop = pivotY + strapLength * scale + connectorHeight;
    const cardLeft = pivotX - cardWidth / 2;
    const cardRight = pivotX + cardWidth / 2;
    const overlapsLaptop =
      Number.isFinite(laptopTop) &&
      cardLeft < laptopRight &&
      cardRight > laptopLeft &&
      cardTop < Number.parseFloat(stageStyle.getPropertyValue("--hero-laptop-bottom")) &&
      cardTop + cardHeight > laptopTop;
    const visible =
      fitsViewportX &&
      clearsHead &&
      strapLength * scale >= minimumDrop - 0.5 &&
      !overlapsLaptop;
    const next: CardPosition = {
      x: pivotX,
      y: pivotY,
      strapLength,
      scale,
      revealClip,
      visible,
    };

    setPosition((current) => {
      if (
        current.visible === next.visible &&
        Math.abs(current.x - next.x) < 0.5 &&
        Math.abs(current.y - next.y) < 0.5 &&
        Math.abs(current.strapLength - next.strapLength) < 0.5 &&
        Math.abs(current.revealClip - next.revealClip) < 0.5 &&
        Math.abs(current.scale - next.scale) < 0.005
      ) return current;
      return next;
    });
  }, [anchorRef]);

  useLayoutEffect(() => {
    measurePosition();
    const button = anchorRef.current;
    const stage = assemblyRef.current?.closest<HTMLElement>("[data-hero-stage]");
    if (!button || !stage) return;

    const observer = new ResizeObserver(measurePosition);
    observer.observe(button);
    observer.observe(stage);
    window.addEventListener("resize", measurePosition);
    window.addEventListener("orientationchange", measurePosition);
    stage.addEventListener("hero:geometry", measurePosition);
    document.fonts.ready.then(measurePosition);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measurePosition);
      window.removeEventListener("orientationchange", measurePosition);
      stage.removeEventListener("hero:geometry", measurePosition);
    };
  }, [anchorRef, measurePosition]);

  useEffect(() => {
    const strap = strapRef.current;
    const pendulum = pendulumRef.current;
    const assembly = assemblyRef.current;
    if (!strap || !pendulum || !assembly) return;

    timelineRef.current?.kill();
    timelineRef.current = null;
    pointerSwingRef.current = null;
    isSettledRef.current = false;
    gsap.set(strap, { height: prefersReducedMotion ? position.strapLength : 0 });
    gsap.set(cardRef.current, {
      clipPath: prefersReducedMotion
        ? "inset(0% 0px 0px 0px)"
        : `inset(${position.revealClip}% 0px 0px 0px)`,
    });
    gsap.set(pendulum, { rotation: 0, transformOrigin: "50% 0%" });
    gsap.set(assembly, { autoAlpha: position.visible && isDropped ? 1 : 0 });

    if (!position.visible || !isDropped) return;
    if (prefersReducedMotion) {
      isSettledRef.current = true;
      return;
    }

    const amplitude = position.scale <= 0.5 ? 2.2 : position.scale <= 0.6 ? 2.8 : 3.4;
    const timeline = gsap.timeline({
      onComplete: () => {
        gsap.set(pendulum, { rotation: 0 });
        pointerSwingRef.current = gsap.quickTo(pendulum, "rotation", {
          duration: 0.9,
          ease: "power2.out",
        });
        isSettledRef.current = true;
      },
    });

    // Navbar reveal precedes a 1s gravity drop; a 2s restrained swing settles over the final second.
    timeline
      .to({}, { duration: 0.5 })
      .to(strap, {
        height: position.strapLength,
        duration: 1,
        ease: "power2.inOut",
      })
      .to(cardRef.current, {
        clipPath: "inset(0% 0px 0px 0px)",
        duration: 1,
        ease: "power2.inOut",
      }, "<")
      .to(pendulum, { rotation: -1.1, duration: 1, ease: "power2.out" }, "<")
      .to(pendulum, { rotation: amplitude, duration: 0.45, ease: "power1.out" })
      .to(pendulum, { rotation: -amplitude * 0.66, duration: 0.65, ease: "power1.out" })
      .to(pendulum, { rotation: amplitude * 0.38, duration: 0.65, ease: "power1.out" })
      .to(pendulum, { rotation: -amplitude * 0.2, duration: 0.65, ease: "power1.out" })
      .to(pendulum, { rotation: 0, duration: 0.6, ease: "power1.out" });

    timelineRef.current = timeline;
    return () => {
      timeline.kill();
      timelineRef.current = null;
      pointerSwingRef.current = null;
    };
  }, [isDropped, position.revealClip, position.scale, position.strapLength, position.visible, prefersReducedMotion]);

  useEffect(() => () => {
    timelineRef.current?.kill();
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isSettledRef.current || prefersReducedMotion || !pointerSwingRef.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const normalizedX = (event.clientX - bounds.left) / bounds.width - 0.5;
    pointerSwingRef.current(Math.max(-1.8, Math.min(1.8, normalizedX * 3.6)));
  };

  const handlePointerLeave = () => {
    if (isSettledRef.current && pointerSwingRef.current) pointerSwingRef.current(0);
  };

  return (
    <div
      ref={assemblyRef}
      className="hero-card-assembly pointer-events-none fixed z-40"
      style={{
        left: position.x,
        top: position.y,
        visibility: position.visible && isDropped ? "visible" : "hidden",
      }}
      aria-hidden={!position.visible}
    >
      <div ref={pendulumRef} className="hero-pendulum-body">
        <div
          className="hero-card-scale flex w-[176px] flex-col items-center"
          style={{ transform: `scale(${position.scale})` }}
        >
          <div
            ref={strapRef}
            className="hero-hanging-lanyard lanyard-strap relative h-0 w-[22px] shrink-0 overflow-hidden rounded-b-[2px]"
          >
            <span className="absolute top-1 left-[5px] font-mono text-[5px] tracking-[0.16em] text-off-white/45 uppercase [writing-mode:vertical-rl]">
              SRISTI SINGH
            </span>
            <span className="absolute top-1 left-[13px] font-mono text-[5px] tracking-[0.16em] text-champagne-gold/55 uppercase [writing-mode:vertical-rl]">
              SRISTI SINGH
            </span>
          </div>

          <div className="hero-card-connector relative z-10 -mt-px flex flex-col items-center">
            <div className="h-3 w-5 rounded-t-[3px] border border-white/20 bg-gradient-to-b from-[#3a393e] to-[#1a191c] shadow-sm" />
            <div className="h-2 w-2.5 rounded-b-full border border-champagne-gold/45 bg-[#242326]" />
          </div>

          <div
            ref={cardRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="hero-id-card pointer-events-auto relative -mt-px w-[176px] rounded-[6px] border border-black/10 bg-off-white p-2.5 text-deep-black shadow-[0_20px_40px_-14px_rgba(0,0,0,0.85),0_2px_6px_rgba(0,0,0,0.35)]"
          >
            <div className="mx-auto mb-1.5 h-1.5 w-8 rounded-full bg-deep-black/15 shadow-inner" />
            <div className="flex items-center justify-between border-b border-deep-black/12 pb-1.5">
              <span className="font-mono text-[8px] font-semibold tracking-[0.14em] text-deep-black uppercase">DEVELOPER CARD</span>
              <span className="font-mono text-[8px] font-medium tracking-[0.1em] text-[#8A6D3B]">2026</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[4px] border border-deep-black/15 bg-charcoal">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/hero/id-photo.webp" alt="Sristi Singh" className="h-full w-full object-cover object-center" />
              </div>
              <div className="min-w-0">
                <p className="font-[family-name:var(--font-display)] text-[13px] font-semibold tracking-tight text-deep-black">Sristi Singh</p>
                <p className="mt-0.5 text-[10px] leading-tight text-deep-black/70">Creative Development</p>
              </div>
            </div>
            <div className="mt-2 space-y-1 border-t border-deep-black/10 pt-1.5 text-[9px]">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono tracking-[0.1em] text-deep-black/55 uppercase">Focus</span>
                <span className="font-medium text-deep-black">Creative Development</span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono tracking-[0.1em] text-deep-black/55 uppercase">Stack</span>
                <span className="text-right font-medium text-deep-black">React · JS · Python</span>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-deep-black/10 pt-1.5">
              <div className="flex items-center gap-1">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-champagne-gold ring-2 ring-champagne-gold/30" />
                <span className="font-mono text-[8px] font-medium tracking-[0.02em] text-deep-black/85">Open to Opportunities</span>
              </div>
              <span className="h-1 w-3 shrink-0 rounded-full bg-champagne-gold/80" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
