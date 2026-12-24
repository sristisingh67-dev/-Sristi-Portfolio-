"use client";

import React from "react";
import { ArrowDown } from "lucide-react";

export interface ScrollIndicatorProps {
  onActivate?: () => void;
}

export const ScrollIndicator = React.forwardRef<HTMLButtonElement, ScrollIndicatorProps>(
  function ScrollIndicator({ onActivate }, ref) {
    return (
      <button
        type="button"
        id="scroll-into-work"
        aria-label="Scroll into the work"
        onClick={onActivate}
        ref={ref}
        className="pointer-events-auto absolute bottom-4 left-1/2 z-40 flex -translate-x-1/2 cursor-pointer flex-col items-center gap-2 border-0 bg-transparent p-0 opacity-0 select-none sm:bottom-6"
      >
        <span className="font-mono text-[length:var(--type-label)] tracking-[0.12em] text-off-white/80 uppercase">
          SCROLL INTO THE WORK
        </span>
        <div className="flex flex-col items-center">
          <div className="h-6 w-[1px] overflow-hidden bg-white/15">
            <div className="h-full w-full animate-[bounce_2.2s_infinite] bg-champagne-gold" />
          </div>
          <ArrowDown
            className="-mt-1 h-3 w-3 text-champagne-gold"
            aria-hidden="true"
          />
        </div>
      </button>
    );
  }
);
