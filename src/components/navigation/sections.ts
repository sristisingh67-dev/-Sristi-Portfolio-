import type { MouseEvent } from "react";

export const sections = ["home", "work", "about", "skills", "journey", "contact"] as const;
export type SectionId = typeof sections[number];
export const sectionEvent = "portfolio:navigate";

export function sectionFromHash(): SectionId | undefined {
  return sections.find(id => location.hash === "#" + id);
}

export function navigateSection(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
  event.preventDefault();
  const id = event.currentTarget.hash.slice(1);
  window.dispatchEvent(new CustomEvent(sectionEvent, { detail: id }));
}
