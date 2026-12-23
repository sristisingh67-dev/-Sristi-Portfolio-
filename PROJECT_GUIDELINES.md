# Project Guidelines — SRISTI Portfolio

This document defines the architecture, design tokens, motion engineering rules, and implementation workflow for the cinematic personal portfolio.

## 1. Design System Tokens

All components must reference CSS variables defined in `src/styles/globals.css` or shared constants in `src/lib/design-tokens.ts`.

| Token | CSS Variable | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Deep Black | `--color-deep-black` | `#080809` | Primary canvas & background |
| Charcoal | `--color-charcoal` | `#242326` | Elevated surfaces, cards, panels |
| Metallic Grey | `--color-metallic-grey` | `#777579` | Secondary copy, muted UI, subtle borders |
| Champagne Gold | `--color-champagne-gold` | `#C5A46D` | Accent highlights, active states, focus rings |
| Off-White | `--color-off-white` | `#E8E6E1` | Primary text & high-contrast elements |

### Visual Direction
- Restraint over excess: dark obsidian surfaces paired with subtle metallic sheen and sparse champagne-gold accents.
- No generic neon gradients or cluttered card shadows.
- Preserve clear visual hierarchy and generous negative space.

## 2. Motion Architecture

- **GSAP + ScrollTrigger**: Use for scroll-linked timelines, pinned scenes (e.g., laptop dive animation), frame scrubbing, and complex multi-step choreography. Always clean up timelines inside `gsap.context()` within `useEffect` / `useGSAP`.
- **Framer Motion**: Use for component mount/unmount transitions, layout animations, micro-interactions, modals, and route/drawer state changes.
- **Reduced Motion**: Respect `prefers-reduced-motion` across both CSS and JS animations.
- **60fps Discipline**: Animate GPU-composited properties (`transform`, `opacity`, `clip-path`). Avoid animating layout properties (`width`, `height`, `top`, `left`).

### Standard Easing
- Cinematic easing: `cubic-bezier(0.22, 1, 0.36, 1)` (`power4.out`)
- Metallic easing: `cubic-bezier(0.16, 1, 0.3, 1)` (`expo.out`)

## 3. Dependency Policy

Core stack installed upfront:
- Next.js (App Router)
- React & TypeScript (strict mode)
- Tailwind CSS
- GSAP & ScrollTrigger
- Framer Motion
- Lucide React

Install advanced libraries (e.g., `three`, `@react-three/fiber`, `@react-three/drei`, `lenis`) **only when required** in later phases such as the 3D mechanical keyboard section.

## 4. Folder & Asset Organization

- `src/app/`: App Router pages, layouts, metadata, and dynamic case studies (`src/app/projects/[slug]/`).
- `src/components/<section>/`: Section-specific components (preloader, hero, navigation, laptop, projects, about, skills, experience, achievements, contact, footer).
- `src/components/ui/`: Shared primitives and reusable UI elements.
- `src/data/`: Structured content modules (projects, skills, experience, achievements).
- `src/hooks/`: Reusable React hooks (scroll state, media queries, motion guards).
- `src/lib/`: Utilities, design tokens, and animation helpers.
- `src/styles/`: Global stylesheets and design tokens.
- `src/types/`: Shared TypeScript interfaces.
- `public/assets/`: Media assets organized by feature (`hero/`, `preloader/`, `laptop/`, `videos/`, `textures/`).
- `public/projects/`, `public/certificates/`, `public/icons/`, `public/resume/`: Domain-specific static files.
- `references/`: Visual references and inspirations grouped by section (not served publicly).

### Asset Rules
- Do not generate placeholder photographs or videos; real assets will be added manually into `public/`.
- Prefer WebP/AVIF for images and compressed MP4/WebM for video loops.
- Keep filenames lowercase and hyphen-separated (e.g., `laptop-frame-001.webp`).

## 5. Planned Implementation Phases

1. **Foundation** (current): Project setup, folder structure, tokens, docs, Git, verification homepage.
2. **Preloader**: Cinematic metallic accordion preloader.
3. **Hero**: Cinematic hero section and navigation.
4. **Laptop Dive**: Scroll-controlled laptop dive animation.
5. **Project Showcase**: Interactive laptop project showcase & case-study pages (`/projects/[slug]`).
6. **About Me**: Narrative and visual introduction.
7. **Skills**: Interactive 3D mechanical keyboard section (add Three.js / R3F in this phase).
8. **Experience & Education**: Timeline and background.
9. **Achievements & Certifications**: Verified credentials and awards.
10. **Contact & Footer**: Final CTA, contact workflow, and footer.

## 6. Code Quality & Accessibility

- Use semantic HTML landmarks (`header`, `nav`, `main`, `section`, `footer`).
- Provide `aria-label` / `aria-hidden` attributes on interactive controls and decorative icons.
- Maintain strict TypeScript typing (no unnecessary `any`).
- Keep Server Components by default; mark interactive/animated components with `"use client"`.
- Verify changes with `npm run lint` and `npm run build` after each major phase.
