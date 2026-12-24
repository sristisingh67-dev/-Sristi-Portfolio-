"use client";

import React, {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";

export const HeroTypography = React.forwardRef<HTMLDivElement>(
  function HeroTypography(_, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const leftWordRef = useRef<HTMLSpanElement>(null);
    const rightWordRef = useRef<HTMLSpanElement>(null);

    useImperativeHandle(ref, () => containerRef.current as HTMLDivElement, []);

    useLayoutEffect(() => {
      const container = containerRef.current;
      const leftWord = leftWordRef.current;
      const rightWord = rightWordRef.current;
      if (!container || !leftWord || !rightWord) return;

      const updateLayout = () => {
        const { width, height } = container.getBoundingClientRect();
        if (!width || !height) return;

        const stage = container.closest<HTMLElement>("[data-hero-stage]");
        if (!stage) return;
        const stageStyle = getComputedStyle(stage);
        const hairLeft = Number.parseFloat(
          stageStyle.getPropertyValue("--hero-hair-left")
        );
        const hairRight = Number.parseFloat(
          stageStyle.getPropertyValue("--hero-hair-right")
        );
        const isDesktopSplit = width >= 1024 && Number.isFinite(hairLeft + hairRight);
        const clearance = Math.min(40, Math.max(24, width * 0.02));
        const safeMargin = Math.min(48, Math.max(24, width * 0.025));
        const leftAvailable = isDesktopSplit
          ? hairLeft - clearance - safeMargin
          : width * 0.48;
        const rightAvailable = isDesktopSplit
          ? Math.min(
              width - hairRight - clearance - safeMargin,
              (() => {
                const talkButton = document.querySelector<HTMLAnchorElement>(
                  ".hero-talk-button"
                );
                if (!talkButton) return width - hairRight - clearance - safeMargin;
                const buttonLeft = talkButton.getBoundingClientRect().left;
                return buttonLeft - hairRight - clearance - safeMargin;
              })()
            )
          : width * 0.48;

        // Measure each real font run at a common size, then fit both to the tighter side.
        leftWord.style.fontSize = "100px";
        rightWord.style.fontSize = "100px";
        const leftWidthPerPixel = leftWord.getBoundingClientRect().width / 100;
        const rightWidthPerPixel = rightWord.getBoundingClientRect().width / 100;
        leftWord.style.fontSize = "";
        rightWord.style.fontSize = "";

        const sharedFontSize = Math.max(
          20,
          Math.min(
            isDesktopSplit ? 144 : 36,
            width * (isDesktopSplit ? 0.08 : 0.075),
            leftAvailable / leftWidthPerPixel,
            rightAvailable / rightWidthPerPixel
          )
        );

        container.dataset.layout = isDesktopSplit ? "split" : "compact";
        if (isDesktopSplit) {
          container.style.setProperty("--hero-hair-left", `${hairLeft}px`);
          container.style.setProperty("--hero-hair-right", `${hairRight}px`);
        }
        container.style.setProperty("--hero-name-clearance", `${clearance}px`);
        container.style.setProperty("--hero-name-size", `${sharedFontSize}px`);
      };

      let isActive = true;
      updateLayout();
      const observer = new ResizeObserver(updateLayout);
      observer.observe(container);
      if (container.parentElement) observer.observe(container.parentElement);
      const stage = container.closest<HTMLElement>("[data-hero-stage]");
      stage?.addEventListener("hero:geometry", updateLayout);
      window.addEventListener("resize", updateLayout);
      document.fonts.ready.then(() => {
        if (isActive) updateLayout();
      });
      return () => {
        isActive = false;
        observer.disconnect();
        stage?.removeEventListener("hero:geometry", updateLayout);
        window.removeEventListener("resize", updateLayout);
      };
    }, []);

    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className="hero-split-wordmark pointer-events-none absolute inset-0 z-20 opacity-0 select-none"
      >
        <span
          ref={leftWordRef}
          data-word="SRISTI"
          className="hero-ghost-wordmark hero-ghost-wordmark-left absolute top-[clamp(4.5rem,7.5vh,5.25rem)] font-[family-name:var(--font-tight)] text-right text-[length:var(--hero-name-size,8vw)] leading-[0.88] font-bold tracking-[-0.055em] whitespace-nowrap uppercase"
        >
          SRISTI
        </span>
        <span
          ref={rightWordRef}
          data-word="SINGH"
          className="hero-ghost-wordmark hero-ghost-wordmark-right absolute top-[clamp(4.5rem,7.5vh,5.25rem)] font-[family-name:var(--font-tight)] text-left text-[length:var(--hero-name-size,8vw)] leading-[0.88] font-bold tracking-[-0.055em] whitespace-nowrap uppercase"
        >
          SINGH
        </span>
      </div>
    );
  }
);
