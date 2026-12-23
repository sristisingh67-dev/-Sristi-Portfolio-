"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavItem } from "./Navbar";

export interface MobileMenuProps {
  isOpen: boolean;
  items: NavItem[];
  activeId: string;
  onClose: () => void;
  onSelect: (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    item: NavItem
  ) => void;
}

export function MobileMenu({
  isOpen,
  items,
  activeId,
  onClose,
  onSelect,
}: MobileMenuProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[calc(var(--z-nav)-1)] flex flex-col justify-between bg-deep-black/95 px-6 pt-24 pb-10 backdrop-blur-md min-[1024px]:hidden"
        >
          <nav className="flex flex-col gap-4">
            {items.map((item, index) => {
              const isActive = activeId === item.id;
              return (
                <motion.a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => onSelect(e, item)}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.04 * index,
                    duration: 0.3,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={cn(
                    "flex items-center justify-between border-b border-white/[0.08] py-3.5 font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight transition-colors",
                    isActive ? "text-champagne-gold" : "text-off-white"
                  )}
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[11px] tracking-[0.2em] text-metallic-grey">
                    0{index + 1}
                  </span>
                </motion.a>
              );
            })}
          </nav>

          <div className="flex items-center justify-between border-t border-white/[0.08] pt-6">
            <button
              type="button"
              onClick={(e) =>
                onSelect(e, {
                  id: "contact",
                  label: "Contact",
                  href: "#contact",
                  implemented: false,
                })
              }
              className="inline-flex items-center gap-2 border border-champagne-gold/45 bg-charcoal/50 px-4 py-2.5 font-mono text-xs tracking-[0.14em] text-warm-gold uppercase"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="font-mono text-[11px] tracking-[0.2em] text-metallic-grey uppercase"
            >
              Close
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
