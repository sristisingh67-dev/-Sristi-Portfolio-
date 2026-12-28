"use client";

import React, { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { navigateSection, type SectionId } from "./sections";
import { MobileMenu } from "./MobileMenu";
import "./navigation.css";

export interface NavItem {
  id: SectionId;
  label: string;
  href: string;
}

interface NavbarProps {
  visible?: boolean;
  activeId: SectionId;
  projectSlug?: string;
  children?: React.ReactNode;
  talkButtonRef?: React.Ref<HTMLAnchorElement>;
}

export function Navbar({ visible = true, activeId, projectSlug, children, talkButtonRef }: NavbarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const prefix = projectSlug ? "/?project=" + encodeURIComponent(projectSlug) : "";
  const items: NavItem[] = [
    { id: "home", label: "Home", href: prefix + "#home" },
    { id: "work", label: "Work", href: prefix + "#work" },
    { id: "about", label: "About Me", href: prefix + "#about" },
    { id: "skills", label: "Skills", href: prefix + "#skills" },
    { id: "journey", label: "Journey", href: prefix + "#journey" },
  ];
  const talk = prefix + "#contact";

  function handleNavClick(event: React.MouseEvent<HTMLAnchorElement>) {
    setIsMobileOpen(false);
    if (!projectSlug) navigateSection(event);
  }

  const renderNavItem = (item: NavItem) => {
    const isActive = activeId === item.id;
    return (
      <a
        key={item.id}
        href={item.href}
        aria-current={isActive ? "location" : undefined}
        onClick={handleNavClick}
        className={cn(
          "group relative py-1 font-sans text-[clamp(12px,0.94vw,14px)] font-medium tracking-[0.04em] uppercase transition-colors duration-300",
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
        inert={!visible}
        className={cn(
          "inset-x-0 top-0 z-[80] transition-opacity duration-500",
          projectSlug ? "relative border-b border-white/10" : "fixed",
          activeId !== "home" && activeId !== "work" && !projectSlug && "bg-deep-black/85 backdrop-blur-sm",
          visible ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div className="hero-nav-shell flex h-16 w-full items-center justify-between md:h-[72px]">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4 lg:gap-5">
            <a
              href={items[0].href}
              onClick={handleNavClick}
              className="shrink-0 font-display text-base font-semibold tracking-tight text-off-white transition-opacity hover:opacity-85 sm:text-lg"
            >
              SS<span className="text-champagne-gold">.</span>
            </a>

            <nav
              aria-label="Primary sections"
              className="hero-nav-left hidden items-center gap-[clamp(0.75rem,1.28vw,1.5rem)] min-[1024px]:flex"
            >
              {items.map(renderNavItem)}
            </nav>
          </div>

          {children}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <a
              ref={talkButtonRef}
              href={talk}
              aria-current={activeId === "contact" ? "location" : undefined}
              onClick={handleNavClick}
              className="hero-talk-button group hidden items-center gap-1 border border-champagne-gold/70 bg-deep-black/35 aria-[current=location]:bg-champagne-gold/15 aria-[current=location]:text-champagne-gold px-3 py-2 font-sans font-medium text-[length:var(--type-control)] tracking-[0.04em] text-off-white uppercase transition-colors duration-300 hover:border-champagne-gold/70 hover:text-champagne-gold min-[1024px]:inline-flex min-[1200px]:gap-1.5 min-[1440px]:px-4"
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

      </header>

      <MobileMenu
        isOpen={isMobileOpen}
        items={items}
        talk={talk}
        activeId={activeId}
        onClose={() => setIsMobileOpen(false)}
        onSelect={handleNavClick}
      />
    </>
  );
}
