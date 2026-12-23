# SRISTI Portfolio

A cinematic personal portfolio built with Next.js App Router, React, TypeScript, Tailwind CSS, GSAP (ScrollTrigger), Framer Motion, and Lucide React.

## Status

**Phase 1 — Foundation Complete.** The workspace, directory structure, design system tokens, documentation, Git repository, and a temporary verification homepage are initialized. Portfolio sections will be built iteratively in upcoming phases.

## Tech Stack

- **Framework**: Next.js (App Router)
- **UI**: React + TypeScript
- **Styling**: Tailwind CSS with custom CSS variables (`src/styles/globals.css`)
- **Motion**: GSAP + ScrollTrigger, Framer Motion
- **Icons**: Lucide React

> Three.js, React Three Fiber, and additional animation libraries will be installed only when needed in later phases (e.g., the 3D mechanical keyboard skills section).

## Design System

- Deep Black: `#080809`
- Charcoal: `#242326`
- Metallic Grey: `#777579`
- Muted Champagne Gold: `#C5A46D`
- Off-White: `#E8E6E1`

See [`PROJECT_GUIDELINES.md`](./PROJECT_GUIDELINES.md) for architecture, motion principles, and coding standards.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Available Scripts

- `npm run dev` — Start the local development server
- `npm run build` — Create a production build
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint checks

## Folder Overview

```text
SRISTI-Portfolio/
├── public/
│   ├── assets/ (hero, preloader, laptop, videos, textures)
│   ├── projects/
│   ├── certificates/
│   ├── icons/
│   └── resume/
├── references/ (preloader, hero, projects, skills, contact)
└── src/
    ├── app/projects/[slug]/
    ├── components/
    │   ├── preloader/
    │   ├── hero/
    │   ├── navigation/
    │   ├── laptop/
    │   ├── projects/
    │   ├── about/
    │   ├── skills/
    │   ├── experience/
    │   ├── achievements/
    │   ├── contact/
    │   ├── footer/
    │   └── ui/
    ├── data/
    ├── hooks/
    ├── lib/
    ├── styles/
    └── types/
```

## Planned Sections

1. Cinematic metallic accordion preloader
2. Cinematic hero section
3. Scroll-controlled laptop dive animation
4. Interactive laptop project showcase
5. About Me
6. Interactive 3D mechanical keyboard skills section
7. Experience and education
8. Achievements and certifications
9. Contact and footer
10. Individual project case-study pages (`/projects/[slug]`)
