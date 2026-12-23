"use client";

import React, { useEffect, useState } from "react";

const ROLES = [
  "Creative Developer",
  "Frontend Developer",
  "Engineering Student",
  "AI & ML Enthusiast",
];

export interface AnimatedRolesProps {
  active: boolean;
  prefersReducedMotion?: boolean;
}

export const AnimatedRoles = React.forwardRef<HTMLDivElement, AnimatedRolesProps>(
  function AnimatedRoles({ active, prefersReducedMotion = false }, ref) {
    const [roleIndex, setRoleIndex] = useState(0);
    const [charCount, setCharCount] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
      if (!active || prefersReducedMotion) return;

      const currentRole = ROLES[roleIndex];
      let delay = isDeleting ? 40 : 68;

      if (!isDeleting && charCount === currentRole.length) {
        delay = 2400;
      } else if (isDeleting && charCount === 0) {
        delay = 340;
      }

      const timer = window.setTimeout(() => {
        if (!isDeleting) {
          if (charCount < currentRole.length) {
            setCharCount((c) => c + 1);
          } else {
            setIsDeleting(true);
          }
        } else {
          if (charCount > 0) {
            setCharCount((c) => c - 1);
          } else {
            setIsDeleting(false);
            setRoleIndex((prev) => (prev + 1) % ROLES.length);
          }
        }
      }, delay);

      return () => window.clearTimeout(timer);
    }, [active, charCount, isDeleting, prefersReducedMotion, roleIndex]);

    const displayedText = prefersReducedMotion
      ? ROLES[0]
      : ROLES[roleIndex].slice(0, charCount);

    return (
      <div
        ref={ref}
        aria-live="polite"
        className="pointer-events-none opacity-0 select-none"
      >
        <div className="inline-flex origin-left -rotate-[8deg] items-center gap-1.5">
          <span className="font-[family-name:var(--font-hand)] text-[clamp(1.15rem,2.2vw,2rem)] leading-none tracking-wide whitespace-nowrap text-off-white drop-shadow-[0_2px_10px_rgba(8,8,9,0.75)]">
            {displayedText}
          </span>
          {!prefersReducedMotion && (
            <span
              aria-hidden="true"
              className="inline-block h-[1.1em] w-[2px] animate-pulse bg-champagne-gold/85"
            />
          )}
        </div>
      </div>
    );
  }
);
