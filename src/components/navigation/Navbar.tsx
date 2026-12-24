"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useProjectSelection } from "@/components/ProjectSelection";
import { navigateToContact } from "./navigateToContact";
import { MobileMenu } from "./MobileMenu";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  implemented?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", href: "#hero", implemented: true },
  { id: "work", label: "Work", href: "#work", implemented: true },
  { id: "about", label: "About", href: "#about", implemented: true },
  { id: "skills", label: "Skills", href: "#skills", implemented: true },
  { id: "contact", label: "Contact", href: "#contact", implemented: true },
];

export interface NavbarProps {
  visible?: boolean;
  onWork: () => void;
  talkButtonRef?: React.Ref<HTMLAnchorElement>;
}

export function Navbar({ visible = true, onWork, talkButtonRef }: NavbarProps) {
  const { showAll } = useProjectSelection();
  const [activeId, setActiveId] = useState("home");
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("#skills, #about, #contact");
    const observer = new IntersectionObserver(() => {
      const center = (window.innerHeight + 72) / 2;
      const active = Array.from(sections).find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= center && bottom > center;
      });
      setActiveId(active?.id ?? "home");
    }, { rootMargin: "-72px 0px 0px", threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!pendingNotice) return;
    const timer = window.setTimeout(() => setPendingNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [pendingNotice]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    item: NavItem
  ) => {
    e.preventDefault();
    setIsMobileOpen(false);

    if (item.id === "work") {
      window.scrollTo({ top: 0, behavior: "instant" });
      onWork();
      return;
    }
    if (item.id === "skills") showAll();
    if (item.id === "contact") return navigateToContact(e);

    if (item.implemented) {
      const target = document.querySelector(item.href);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
      return;
    }

    setPendingNotice(`${item.label} section coming in the next phase.`);
  };

  const renderNavItem = (item: NavItem) => {
    const isActive = activeId === item.id;
    return (
      <a
        key={item.id}
        href={item.href}
        aria-current={isActive ? "location" : undefined}
        onClick={(e) => handleNavClick(e, item)}
        className={cn(
          "group relative py-1 font-sans text-[11px] tracking-[0.08em] uppercase transition-colors duration-300",
          isActive
            ? "text-champagne-gold"
            : "text-off-white/75 hover:text-off-white"
        )}
      >
        <span>{item.label}</span>
        <span
          aria-hidden="true"
          className={cn(
            "absolute right-0 bottom-0 left-0 h-[1px] origin-left bg-champagne-gold transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
          )}
        />
      </a>
    );
  };

  return (
    <>
      <header
        aria-label="Primary navigation"
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-opacity duration-500",
          visible ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div className="hero-nav-shell flex h-16 w-full items-center justify-between md:h-[72px]">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4 lg:gap-5">
            <a
              href="#hero"
              onClick={(e) => handleNavClick(e, NAV_ITEMS[0])}
              className="shrink-0 font-[family-name:var(--font-display)] text-base font-semibold tracking-tight text-off-white transition-opacity hover:opacity-85 sm:text-lg"
            >
              SS<span className="text-champagne-gold">.</span>
            </a>

            <nav
              aria-label="Primary sections"
              className="hero-nav-left hidden items-center gap-[clamp(0.55rem,1.1vw,1.25rem)] min-[1024px]:flex"
            >
              {NAV_ITEMS.slice(0, 4).map(renderNavItem)}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <nav
              aria-label="Contact navigation"
              className="hero-nav-right hidden items-center gap-2 min-[1024px]:flex min-[1200px]:gap-3"
            >
              {renderNavItem(NAV_ITEMS[4])}
            </nav>
            <a
              ref={talkButtonRef}
              href="#contact"
              onClick={(e) => handleNavClick(e, NAV_ITEMS[4])}
              className="hero-talk-button group hidden items-center gap-1 border border-white/15 bg-deep-black/35 px-1.5 py-1.5 font-mono text-[9px] tracking-[0.1em] text-off-white uppercase transition-colors duration-300 hover:border-champagne-gold/70 hover:text-champagne-gold min-[1024px]:inline-flex min-[1200px]:gap-1.5 min-[1200px]:px-2.5 min-[1200px]:text-[10px] min-[1440px]:px-3.5 min-[1440px]:text-[11px]"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={() => setIsMobileOpen((prev) => !prev)}
              aria-label={isMobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMobileOpen}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] border border-white/15 bg-deep-black/50 text-off-white transition-colors hover:border-champagne-gold/60 hover:text-champagne-gold min-[1024px]:hidden"
            >
              {isMobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Graceful notice for upcoming portfolio sections */}
        <AnimatePresence>
          {pendingNotice && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-none mx-auto mt-1 flex w-fit items-center gap-2 rounded-[4px] border border-champagne-gold/30 bg-deep-black/90 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-champagne-gold uppercase"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-champagne-gold" />
              <span>{pendingNotice}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <MobileMenu
        isOpen={isMobileOpen}
        items={NAV_ITEMS}
        activeId={activeId}
        onClose={() => setIsMobileOpen(false)}
        onSelect={handleNavClick}
      />
    </>
  );
}
