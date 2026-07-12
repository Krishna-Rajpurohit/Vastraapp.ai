# VastraApp.ai

Premium production-grade repository for VastraApp.ai.

---

## Repository Structure

```
vastraapp.ai/
├── documentation/        Design system, standards, and project governance docs
├── assets/               Static assets that ship with the project
│   ├── icons/            SVG and icon files
│   ├── images/           Photography, illustrations, and raster images
│   └── fonts/            Custom or self-hosted typeface files
├── public/               Files served at the root URL (favicon, robots.txt, OG images)
├── src/
│   ├── components/       Reusable UI components (atoms, molecules, organisms)
│   ├── animations/       Animation configs, keyframes, and motion utilities
│   ├── sections/         Full page sections assembled from components
│   └── utilities/        Helper functions, hooks, constants, and shared logic
└── README.md
```

---

## Folder Guide

### `documentation/`
The single source of truth for every decision made on this project — design, motion, copy, code, and process. Fill these documents before building anything.

**Documentation hierarchy.** Design documentation reads top-down in three levels — authority flows downward, never up:

- **Level 1 — Why:** [design-bible.md](documentation/design-bible.md) is the highest-level design authority. Brand identity, vision, values, and the philosophy behind every visual decision. No implementation detail lives here.
- **Level 2 — What:** [visual-language.md](documentation/visual-language.md), [ui-design-bible.md](documentation/ui-design-bible.md), [motion-design-bible.md](documentation/motion-design-bible.md), [component-system.md](documentation/component-system.md), [ux-principles.md](documentation/ux-principles.md) — the concrete visual/interaction system that expresses Level 1's philosophy, shipped-code-verified where applicable.
- **Level 3 — How:** [design-system-audit.md](documentation/design-system-audit.md), [technical-architecture.md](documentation/technical-architecture.md), [frontend-blueprint.md](documentation/frontend-blueprint.md), [coding-standards.md](documentation/coding-standards.md), [implementation-roadmap.md](documentation/implementation-roadmap.md) — engineering-facing reference: exact tokens, exact file/component mappings, build sequencing.

If a Level 3 document and a Level 1/2 document ever disagree, Level 3 wins on the *exact value* (it's verified against shipped code); Level 1/2 wins on the *reasoning* for whether that value should stay or change.

| File | Purpose |
|------|---------|
| [project-charter.md](documentation/project-charter.md) | Project vision, goals, scope, stakeholders, and success metrics |
| [design-bible.md](documentation/design-bible.md) | **Level 1.** Brand identity, vision, mission, values, voice, and the design philosophy every other document inherits from — no implementation detail |
| [motion-design-bible.md](documentation/motion-design-bible.md) | **Level 2.** Animation philosophy, easing curves, duration scale, and motion vocabulary. (`motion-bible.md` is a still-empty earlier scaffold — this is the authored, in-use document; see naming note below.) |
| [ux-principles.md](documentation/ux-principles.md) | **Level 2.** Interaction patterns, information architecture, and user mental models |
| [component-system.md](documentation/component-system.md) | **Level 2.** Atomic design structure, component API standards, and state variants |
| [visual-language.md](documentation/visual-language.md) | **Level 2.** Aesthetic direction, visual hierarchy, imagery, and white space philosophy |
| [ui-design-bible.md](documentation/ui-design-bible.md) | **Level 2.** The shipped visual system (typography, color tokens, glass, shadow, radius) extracted from real Hero code — the concrete expression of design-bible.md's philosophy |
| [design-system-audit.md](documentation/design-system-audit.md) | **Level 3.** Code-verified inventory of every shipped color, type, spacing, grid, and component value across every section — the engineering-facing counterpart to ui-design-bible.md. (Formerly `design-bible.md`; renamed when design-bible.md was reclaimed as the Level 1 philosophy document — see design-bible.md's own note.) |
| [content-guidelines.md](documentation/content-guidelines.md) | Brand voice, tone, headline style, microcopy, and terminology |
| [technical-architecture.md](documentation/technical-architecture.md) | **Level 3.** Tech stack, routing, state management, API layer, and deployment |
| [frontend-blueprint.md](documentation/frontend-blueprint.md) | **Level 3.** Engineering specification translating locked UX/motion into component architecture |
| [accessibility-standards.md](documentation/accessibility-standards.md) | WCAG compliance targets, keyboard nav, ARIA, and reduced motion |
| [performance-guide.md](documentation/performance-guide.md) | Core Web Vitals targets, image optimization, and bundle budget |
| [section-workflow.md](documentation/section-workflow.md) | Step-by-step lifecycle for designing and building each page section |
| [coding-standards.md](documentation/coding-standards.md) | **Level 3.** File naming, component structure, commit conventions, and code style |
| [review-checklist.md](documentation/review-checklist.md) | Pre-merge checklist covering design, copy, animation, a11y, and performance |
| [section-blueprints.md](documentation/section-blueprints.md) | Layout, content, and animation specs for every section before it is built |
| [implementation-roadmap.md](documentation/implementation-roadmap.md) | **Level 3.** Phased execution plan sequencing the documents above |

**Naming note:** `motion-bible.md` exists as an empty earlier scaffold; `motion-design-bible.md` is the real, authored, actively-referenced motion document (cited throughout `frontend-blueprint.md`, `project-lock.md`, and shipped code). This mirrors the `design-bible.md` situation resolved above and is flagged here as the same class of naming debt, unresolved for now — not silently repointing the hierarchy at an empty file.

---

### `assets/`
Static files that are referenced by source code but do not belong inside `src/`.

- `icons/` — SVG icon files, organized by category
- `images/` — Photography, illustrations, and raster assets; originals and exports
- `fonts/` — Self-hosted font files (woff2 preferred)

---

### `public/`
Files served verbatim from the root URL. Includes `favicon.ico`, `robots.txt`, `sitemap.xml`, and Open Graph images. Do not put reusable assets here.

---

### `src/components/`
All reusable UI building blocks. Organized by atomic design level (atoms → molecules → organisms). Each component lives in its own folder with its markup, styles, and any local logic.

---

### `src/animations/`
Animation definitions separated from component logic. Includes easing presets, keyframe definitions, scroll-trigger configs, and any shared motion utilities. Keeps animation authoring in one place for consistency with the Motion Bible.

---

### `src/sections/`
Full page sections assembled from components. Each section corresponds to a blueprint in `documentation/section-blueprints.md`. Sections are never reused across pages — they are page-specific compositions.

---

### `src/utilities/`
Shared helper functions, custom hooks, constants, type definitions, and any logic that does not belong to a specific component. Keep utilities pure and well-named — no UI concerns here.

---

## Workflow

1. Complete the documentation before writing any code.
2. Define a section blueprint for every section before building it.
3. Follow the section workflow in [section-workflow.md](documentation/section-workflow.md).
4. Run through the [review-checklist.md](documentation/review-checklist.md) before every merge.

---

*VastraApp.ai — Built with intention.*
