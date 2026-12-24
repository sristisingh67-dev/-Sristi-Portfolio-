import type { MouseEvent } from "react";

export function navigateToContact(event: MouseEvent<HTMLElement>) {
  const section = document.getElementById("contact");
  if (!section) return;
  event.preventDefault();
  // Direct scrolling bypasses the cinematic wheel, touch and keyboard gestures.
  section.focus({ preventScroll: true });
  section.scrollIntoView({
    block: "start",
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}
