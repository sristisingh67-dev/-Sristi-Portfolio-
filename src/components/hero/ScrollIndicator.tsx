"use client";

import React from "react";
import { ArrowDown } from "lucide-react";

export const ScrollIndicator = React.forwardRef<HTMLDivElement>(
  function ScrollIndicator(_, ref) {
    return (
      <div
        id="scroll-into-work"
        ref={ref}
        className="pointer-events-none absolute bottom-4 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-2 opacity-0 select-none sm:bottom-6"
      >
        <span className="font-mono text-[9px] tracking-[0.26em] text-off-white/75 uppercase sm:text-[10px]">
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
      </div>
    );
  }
);
