"use client";

import React, { useEffect, useState } from "react";

const ROLES = [
  "Engineering Student",
  "Frontend Developer",
  "Creative Technologist",
  "AI & ML Enthusiast",
];

export interface AnimatedRolesProps {
  active: boolean;
  prefersReducedMotion?: boolean;
}

export const AnimatedRoles = React.forwardRef<HTMLDivElement, AnimatedRolesProps>(
  function AnimatedRoles({ active, prefersReducedMotion = false }, ref) {
    const [roleIndex, setRoleIndex] = useState(0);
    const [charCount, setCharCount] = useState(1);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
      if (!active || prefersReducedMotion) return;

      const currentRole = ROLES[roleIndex];
      let delay = isDeleting ? 40 : 68;

      if (!isDeleting && charCount === currentRole.length) {
        delay = 2400;
      }

      const timer = window.setTimeout(() => {
        if (!isDeleting) {
          if (charCount < currentRole.length) {
            setCharCount((c) => c + 1);
          } else {
            setIsDeleting(true);
          }
        } else {
          if (charCount > 1) {
            setCharCount((c) => c - 1);
          } else {
            setIsDeleting(false);
            setRoleIndex((prev) => (prev + 1) % ROLES.length);
          }
        }
      }, delay);

      return () => window.clearTimeout(timer);
    }, [active, charCount, isDeleting, prefersReducedMotion, roleIndex]);

    const displayedText = !active || prefersReducedMotion
      ? ROLES[0]
      : ROLES[roleIndex].slice(0, charCount);

    return (
      <div
        ref={ref}
        aria-live="polite"
        className="pointer-events-none select-none"
        hidden={!active}
      >
        <div className="inline-flex origin-left -rotate-[8deg] items-center gap-1.5">
          <span className="font-hand font-semibold text-[clamp(1.35rem,2.35vw,2.25rem)] leading-[1.1] whitespace-nowrap text-off-white drop-shadow-[0_2px_5px_rgba(12,12,13,0.6)]">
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
