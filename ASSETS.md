# Assets Manifest — SRISTI Portfolio

This document tracks the exact expected paths, filenames, technical specifications, and intended purposes for all media and design reference assets in `SRISTI-Portfolio`.

> **Rule:** Original assets must never be modified, cropped, compressed, regenerated, or deleted without explicit instruction.

---

## 1. Current Workspace Scan Status

A recursive scan of `public/assets/` and `references/` found **no user-added media or reference files on disk** (only `.gitkeep` directory placeholders exist).

Four media files were inspected from the chat upload:
1. Hero portrait (`.jpg`) — **not yet placed in `public/assets/hero/`**
2. Laptop-in-hand image (`.jpg`) — **not yet placed in `public/assets/laptop/`**
3. Floating laptop image (`.jpg`) — **not yet placed in `public/assets/laptop/`**
4. Cinematic transition video (`dive.mp4.mp4`) — **not yet placed in `public/assets/videos/`**

Design reference images for `references/` were **not found on disk** and were **not attached**.

---

## 2. Primary Portfolio Media (`public/assets/`)

| Asset | Expected Path & Filename | Status | Inspected Dimensions / Specs | Aspect Ratio | Intended Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Portrait** | `public/assets/hero/hero-portrait.jpg` | Missing on disk (inspected from upload) | `1670 x 942` px, `128.6 KB` | `~1.773` (16:9) | Full-bleed studio portrait in the cinematic Hero section (`object-cover`, subject positioned on the right with warm desk lamp & code monitor on the left). |
| **Laptop-in-Hand** | `public/assets/laptop/laptop-in-hand.jpg` | Missing on disk (inspected from upload) | `1672 x 941` px, `95.1 KB` | `~1.777` (16:9) | Entry/mid-transition visual bridging the hero portrait and the isolated laptop dive; front-facing laptop held in hand with pure black screen for UI compositing. |
| **Floating Laptop** | `public/assets/laptop/laptop-floating.jpg` | Missing on disk (inspected from upload) | `1671 x 941` px, `64.3 KB` | `~1.776` (16:9) | Centered, isolated laptop state for the interactive project showcase and post-dive viewport; matches the geometry and studio backdrop of `laptop-in-hand.jpg`. |
| **Cinematic Dive Video** | `public/assets/videos/dive.mp4` | Missing on disk (uploaded as `dive.mp4.mp4`) | `1284 x 724` px, `4.923s`, `3.3 MB` | `~1.773` (16:9) | Scroll-controlled laptop dive transition video driven by GSAP `ScrollTrigger`. Rename from `dive.mp4.mp4` to `dive.mp4` when placing on disk. |

### Optional / Future Asset Directories (`public/assets/`)
- `public/assets/preloader/` — Metallic textures, emblem SVGs, or audio/visual cues if needed for the metallic accordion preloader (currently empty).
- `public/assets/textures/` — Subtle noise/grain overlays, brushed-metal normal/roughness maps, or 3D mechanical keyboard textures for later phases (currently empty).

---

## 3. Domain & Static Directories (`public/`)

| Directory | Status | Intended Purpose |
| :--- | :--- | :--- |
| `public/projects/` | Empty (`.gitkeep` only) | Project screenshots, thumbnails, and case-study media for `/projects/[slug]`. |
| `public/certificates/` | Empty (`.gitkeep` only) | Achievement and certification badges/images. |
| `public/icons/` | Empty (`.gitkeep` only) | Custom SVG icons, favicon, and app manifest icons. |
| `public/resume/` | Empty (`.gitkeep` only) | Downloadable PDF resume (e.g., `Sristi-Resume.pdf`). |

---

## 4. Design Reference Directories (`references/`)

All reference directories are currently empty (`.gitkeep` only) and not served publicly:

| Directory | Status | Intended Purpose |
| :--- | :--- | :--- |
| `references/preloader/` | Missing reference images | Visual references for the metallic accordion preloader. |
| `references/hero/` | Missing reference images | Layout, typography, and lighting references for the Hero section. |
| `references/projects/` | Missing reference images | Layout and UI references for the laptop showcase & case studies. |
| `references/skills/` | Missing reference images | References for the interactive 3D mechanical keyboard skills section. |
| `references/contact/` | Missing reference images | References for the contact section and footer. |

---

## 5. Suitability Assessment (Hero & Laptop Transition)

- **Aspect Ratio & Framing Consistency**: All 3 stills (`~1670x941`, `16:9`) and the transition video (`1284x724`, `16:9`) share a matching `~1.77` widescreen aspect ratio and consistent dark studio lighting (`#080809`–`#242326`), which is well-suited for seamless cross-fades and pinned GSAP `ScrollTrigger` transitions.
- **Screen Overlay Readiness**: Both `laptop-in-hand.jpg` and `laptop-floating.jpg` have a straight-on bezel and pure black screen area, making CSS/canvas UI projection inside the laptop screen straightforward.
- **Mobile Framing Note**: Because `hero-portrait.jpg` places the subject on the right side of a 16:9 frame, responsive hero styling should use `object-[65%_center]` (or similar focal-point positioning) on narrow portrait screens.
- **Video Notes**:
  - Normalize the double extension `dive.mp4.mp4` → `dive.mp4` when placing it in `public/assets/videos/dive.mp4`.
  - At `1284 x 724` (`~4.92s`, `3.3 MB`), the video is lightweight and fast to buffer; if scroll-scrubbing in GSAP later shows keyframe stepping, we can evaluate keyframe-dense encoding or frame extraction at that time without altering the original file.
