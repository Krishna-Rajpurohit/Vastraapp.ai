# Light Theme Atmosphere Bible
## Premium Ambient White Design System — VastraApp.ai

**Status:** Proposal for review · 2026-07-12
**Scope:** Light theme only. Dark theme, layout, spacing, typography, content, animation timing, and component hierarchy are untouched.
**Companion docs:** `ui-design-bible.md`, `visual-language.md`, `motion-bible.md`

---

## 1. Overall Design Philosophy

**"Warm marble under cool daylight."**

The dark theme feels cinematic because darkness gives light somewhere to go — every glow reads as atmosphere. The light theme fails for the inverse reason: on a white page, light has nowhere to land. The fix is not more decoration. The fix is to treat the page as a **physical space with a lighting rig**, the same way the dark theme already implicitly does.

Three-layer model, strictly ordered:

1. **Material** — the surfaces themselves (page, cards, panels). Near-white, never pure white, with microscopic tonal steps that create separation the way marble differs from plaster.
2. **Light** — a single continuous ambient system that spans the whole scroll. All blue lives here, not in the surfaces. Light is cool; material stays warm-neutral. That warm-material / cool-light contrast is how architectural lighting works in an Apple Store, and it is what prevents the result from reading as "generic blue SaaS."
3. **Air** — grain, haze, and vignette. The thing between the viewer and the surfaces. Felt, never seen.

Everything in this document is an instance of one of those three layers. If a proposed effect isn't clearly material, light, or air — it's decoration, and it gets cut.

Governing constraint: **at 100% zoom, a visitor should not be able to point at any single effect.** They should only notice that the page feels expensive.

---

## 2. Why the Current Light Theme Feels Harsh

Diagnosis against the actual implementation (`src/index.css`, section files):

1. **Full-field maximum luminance.** `--bg-primary: #FAFAF8` is ~98% luminance and covers nearly the entire viewport in most sections. The eye adapts to the brightest large area on screen; when that area is the whole screen, everything else must fight it for contrast, and extended reading physically fatigues.
2. **The lighting rig stops after the Hero.** `HeroBackground.jsx` runs six layers (vignette, `.ambient-sweep`, silver diagonal, breathing center glow, four mesh blobs, twelve particles, hover-reactive `.hero-spotlight`). The Photoshoot section has its own sweep and `--studio-light`. Then MIS, Image Search, Data Entry, and Calling Agent sit on flat `var(--bg-primary)` — the visitor scrolls out of a lit showroom into an unlit hallway. The inconsistency is more damaging than flatness itself, because the Hero teaches the visitor to expect atmosphere.
3. **No material hierarchy.** Cards use `--bg-glass: rgba(250,250,248,0.72)` over `#FAFAF8` — white glass on a white wall. Frosted glass only reads as glass when there is something behind it to frost. With nothing behind it, the 0.72 alpha is invisible and cards separate by border alone.
4. **Neutral black shadows.** All four shadow tokens are `rgba(0,0,0,…)`. Pure-black shadow on warm white reads grey and dirty — like dust, not depth. Real daylight shadows are cool (skylight fills them with blue).
5. **Mathematically clean gradients on large fields.** The subtle radials that do exist can band on wide gamut/8-bit displays because there is no grain to dither them. Banding is the single fastest way for "subtle" to read as "cheap."

None of these are layout or content problems. All five are lighting and material problems — which is why this is an evolution, not a redesign.

---

## 3. Why These Improvements Solve It

Each fix maps one-to-one onto a diagnosis:

| Problem | Fix | Layer |
|---|---|---|
| Full-field max luminance | Base surfaces step down 1–2%; vignette pulls edges down further | Material |
| Lighting stops after Hero | One fixed, page-spanning ambient canvas that every section drives via scrollspy | Light |
| White glass on white wall | Tonal separation between page and card + real content (the ambient light) behind the frost | Material |
| Grey-black shadows | Blue-tinted layered shadows + white top keyline | Light |
| Gradient banding | Global film grain dithers every gradient for free | Air |

The critical structural decision: **atmosphere becomes one continuous system, not per-section decorations.** A single fixed layer behind all content, whose color and position interpolate as the visitor scrolls, is simultaneously cheaper to render (no per-section blurred layers stacking), impossible to make inconsistent (one source of truth), and inherently cinematic (light *evolves*, it never *cuts*).

---

## 4. Atmospheric Lighting Philosophy

**One sky, many rooms.** The whole page shares a single ambient light source; each section tints and repositions it. The visitor never leaves the building — they walk between rooms of it.

### 4.1 The Ambient Canvas

A single `position: fixed; inset: 0; z-index: 0; pointer-events: none` element behind all sections (light theme only — gate with `:not(.dark)` or the theme root class). It composes:

- **Primary light** — one very large radial (`120vmax`), pre-blurred by its own gradient falloff (no `filter: blur()` — falloff in the gradient stops render cost). Peak opacity **0.05–0.08**, never higher. Position and hue are driven by two CSS custom properties (`--ambient-hue`, `--ambient-x/--ambient-y`) that the existing scrollspy updates.
- **Counter-light** — a second, dimmer radial (opacity ~0.03) placed roughly opposite the primary. Real rooms are never lit from one side; the counter-light is what makes it feel spatial instead of decorative.
- **Haze floor** — an ultra-soft vertical gradient, `rgba(hue, 0.02)` at the top of the viewport fading to transparent by 40% — the "sky through a window" cue.

### 4.2 Rules of light

1. **Low and slow.** No light layer above 0.08 opacity. All positional transitions ≥ 1200ms with the existing ease curves (`cubic-bezier(0.25, 0.46, 0.45, 0.94)` from `.hero-spotlight` is the house curve — reuse it).
2. **Light is always cool-blue family** (hue 185°–235°, see §9). Saturation stays low; hue does the differentiating.
3. **Light never sits on text.** Radial centers are placed behind or beside typography blocks, never centered on body copy (the Hero already does this correctly — the aura sits behind the heading, illuminating the *zone*, not the letters).
4. **Existing Hero and Photoshoot rigs stay.** They become *local* accents on top of the global canvas — the same relationship a spotlight has to daylight. Their opacities may need a ~20% trim once the canvas exists underneath, tuned by eye.

### 4.3 Cursor light (extends §Hero's existing language)

One global cursor-following radial in the ambient canvas: ~600px, `rgba(accent, 0.04)`, following the pointer with a 150–200ms lag (spring, not instant — instant reads as a flashlight, lagged reads as ambient reflection). Disabled on touch devices and under `prefers-reduced-motion`. On interactive cards, this pairs with §7's border illumination. Light theme only; dark theme keeps its current behavior unchanged.

---

## 5. Material Philosophy

**Every surface is a stone or a glass — nothing is "just white."**

### 5.1 Token evolution (light theme block only)

| Token | Current | Proposed | Rationale |
|---|---|---|---|
| `--bg-primary` | `#FAFAF8` | `#F7F8FA` | Steps off pure white, rotates the warm cast toward neutral-cool. Still reads white; the eye only notices it's *comfortable*. |
| `--bg-secondary` | `#F4F1EB` (warm cream) | `#EFF2F7` | The cream is the biggest character change in this proposal — flagged in §12 for a side-by-side decision. |
| `--bg-glass` | `rgba(250,250,248,0.72)` | `rgba(252,253,255,0.66)` | Slightly cooler, slightly more transparent so the ambient canvas shows through the frost. |
| *(new)* `--bg-elevated` | — | `#FCFDFF` | Card face. One step *brighter* than the page — in daylight, raised surfaces catch more light. This single token creates the material hierarchy §2.3 says is missing. |

Undertone budget: no surface deviates from neutral grey by more than ~2 points of blue. Beyond that it stops being an undertone and becomes a color.

### 5.2 Material vocabulary

- **The page** = honed marble: matte, faintly cool, takes light softly (the ambient canvas is what "takes light" means).
- **Cards** = frosted glass panels standing in front of the marble (§7).
- **Chrome** (navbar, controls) = polished aluminium: `--bg-glass` + `backdrop-filter` + a 1px white top edge.
- **Nothing is glossy.** No specular hotspots, no plastic sheen, no 45° fake-glass diagonal streaks. Reflection is expressed only as *edges catching light* (keylines), which is how matte-finished premium hardware actually behaves.

---

## 6. Background Philosophy

**The background is weather, not wallpaper.**

Stack, bottom to top (all `pointer-events: none`, all behind content):

1. `--bg-primary` fill — the wall.
2. Ambient canvas (§4.1) — the light.
3. **Grain** — one fixed full-viewport overlay using an SVG `feTurbulence` noise tile as a data-URI `background-image`, `opacity: 0.015–0.025`, `mix-blend-mode: overlay`. One element, zero JS, and it retroactively dithers every gradient on the page (kills §2.5 banding). Tile ≥ 200px so repetition is invisible.
4. **Page vignette** — the existing `.hero-vignette` recipe (`transparent 55% → rgba(10,9,8,0.045)`), promoted from Hero-only to the fixed stack. Pulls edge luminance down so content sits in the brightest zone — the cheapest possible "premium lighting" move because it's how every photograph you've ever admired is graded.

What the background must never do: move fast, show an edge, contain a shape with a nameable silhouette, or exceed the opacity ceilings above. "Alive" means barely-perceptible drift on the ambient canvas (the existing 23–28s sweep/mesh timings are the correct tempo — reuse them), not animation.

---

## 7. Card Philosophy

**A card is a pane of frosted glass catching daylight from above.**

Anatomy, top to bottom:

1. **Top keyline** — `inset 0 1px 0 rgba(255,255,255,0.65)`. The edge catching skylight. This one highlight does more premium work than any other single change in this document.
2. **Face** — `--bg-elevated` for opaque cards; `--bg-glass` + `backdrop-filter: blur(20px) saturate(1.1)` for glass cards. The slight saturate makes the ambient blue behind the card bloom faintly through the frost — the "translucent" feeling, achieved honestly.
3. **Border** — replace flat `--border-subtle` with a soft dual edge: `1px solid rgba(42,91,150,0.10)`, brightening toward the top via a border-image or a ::before gradient overlay. Reads as edge lighting, not as an outline.
4. **Shadow** — see §7.1.
5. **Hover** (interactive cards only) — border alpha rises to ~0.18 and the shadow's blue layer deepens one step, 400ms. No lift/translate changes — motion is frozen per the project rule; only light responds.

### 7.1 Premium shadows (replaces §2.4)

Shadow = **cool ambient occlusion + tight contact + lit top edge**, replacing single black layers. Blue base `#2A5B96` at very low alpha reads as *shade* (air between object and ground), where black reads as *dirt*:

```css
--shadow-card:
  inset 0 1px 0 rgba(255, 255, 255, 0.65),   /* skylight on the top edge */
  0 1px 2px rgba(23, 43, 77, 0.05),           /* contact shadow */
  0 8px 24px rgba(42, 91, 150, 0.07),         /* ambient occlusion, cool */
  0 24px 48px rgba(42, 91, 150, 0.045);       /* environmental falloff */
```

Scale `--shadow-sm/md/lg` with the same three-layer recipe at different spreads. Dark theme shadow tokens stay exactly as they are.

---

## 8. Section-to-Section Lighting Strategy

**The scroll is a walk through one building at golden-daylight hour.**

- The scrollspy that already drives the navbar (Home / AI Workforce / AI Calling Agent) also drives the ambient canvas: entering a section's trigger zone starts an interpolation of `--ambient-hue` and light position over ~1.5–2s. Because the canvas is fixed and the properties are continuous, mid-scroll states are legitimate blends — there is no "seam" to hide, by construction.
- **Position choreography:** the primary light alternates sides down the page (Hero: upper-right — matching the existing spotlight bias — then upper-left for Photoshoot, right for Image Search, and so on). The alternation is the "never repetitive" mechanism: same system, different geometry every room.
- **Fast-scroll degradation is graceful:** CSS transitions on custom properties simply chase the latest target; a visitor flicking to the footer sees one smooth long blend, not six queued flashes.
- Section-local rigs (Hero, Photoshoot studio light) remain the only *local* lighting. No other section gets its own blurred layers — their identity comes entirely from the shared canvas (§9). This is the discipline that keeps GPU cost flat and the look coherent.

---

## 9. Environmental Identity per AI Employee

Each workspace tints the *same* canvas — one lighting rig, six gel filters. Differences live in hue and geometry only; opacity, blur, scale, and tempo are locked global constants, which is what keeps the family unmistakable.

| Section | Atmosphere | Hue (≈) | Light geometry |
|---|---|---|---|
| Hero / AI Workforce | Cool blue — the establishing shot | `215°` (`#2A5B96` family — the existing aura, now canonical) | Upper-right, matching current `.hero-spotlight` |
| AI Photoshoot | Soft blue, breath of lavender — studio strobe softbox | `232°`, desaturated | Upper-left, tall ellipse (a standing softbox) |
| AI Image Search | Scanning cyan — optical, lens-like | `197°` | Center-right, wide flat ellipse (a scan field) |
| AI MIS | Ice blue — analytical clarity | `210°`, lowest saturation of the set | High center, symmetric (an overhead skylight) |
| AI Data Entry | Silver blue — machined metal | `220°`, greyed | Low-left, shallow (light across a desk) |
| AI Calling Agent (Sam) | Soft teal — human warmth in the voice | `185°` | Center-left, round (a presence, not a fixture) |

Rules: adjacent sections differ by ≥ 12° of hue so transitions are felt; all six stay inside 185°–235° so the page never leaves its blue-daylight family; **none of these hues may ever color text, icons, borders or data marks** — atmosphere is not branding, and the existing accent/`--gold` system stays the only foreground color voice. (Same discipline as the MIS rule that brand gold is never a data mark.)

---

## 10. Consistency Without Repetition

Split every atmospheric property into **locked** or **free**:

- **Locked (global constants):** opacity ceilings, gradient falloff profile, grain amount, vignette strength, transition duration and curve, shadow recipe, card anatomy, drift tempo (20–30s family). These are the *style*. They never vary.
- **Free (per section):** hue within 185°–235°, light position/side, ellipse aspect, counter-light placement. These are the *performance*. They always vary.

A visitor's eye reads the locked set as "one designer made this whole page" and the free set as "and every room is different." Repetition and inconsistency are both failures of the same kind — putting a property in the wrong list. When in doubt, lock it: a too-consistent page is premium; a too-varied one is a template.

---

## 11. Implementation Priorities (highest impact → lowest)

1. **Shadow system (§7.1) + top keylines.** One token block, touches every card on the site, zero layout/perf risk. The single biggest premium-per-line-of-CSS change available.
2. **Base surface retune (§5.1).** Four token values. Kills the pure-white fatigue globally. Needs the §12 cream decision first.
3. **Global ambient canvas + scrollspy hue drive (§4.1, §8, §9).** The headline feature — extends the Hero's atmosphere to the whole page and delivers the per-section identities. One new component, one fixed element.
4. **Film grain (§6.3).** Trivial to add, and it protects item 3 from banding — ship it in the same change.
5. **Page vignette promotion (§6.4).** One element moved from Hero-scope to fixed-scope.
6. **Card glass evolution (§7.2–7.3)** — `--bg-elevated`, cooler glass, dual-edge borders, hover light response.
7. **Global cursor light (§4.3).** Lovely, but it's the garnish; it only reads properly once items 2–6 exist.
8. **Local rig retuning** — trim Hero/Photoshoot layer opacities against the new canvas, by eye, last.

Items 1, 2, 4, 5 are pure CSS-token work. Items 3 and 7 are the only new components. Everything is gated to the light theme; the dark block of every token is untouched.

---

## 12. Creative Director Review — Self-Critique

**What survives scrutiny.** The one-canvas architecture is the load-bearing decision and it is right: it is the only approach that makes inconsistency structurally impossible rather than a matter of vigilance, and it is also the cheapest to render. The warm-material/cool-light split is timeless rather than trendy — it is a physical lighting principle, not a visual fashion. The locked/free split (§10) is the enforcement mechanism that keeps this from decaying as new sections ship.

**Where the proposal was trendy and got corrected.** The first-draft instinct for "premium glass reflections" was diagonal specular streaks across card faces — pure 2021 glassmorphism, deleted in favor of edge keylines only. Likewise "living background" initially meant animated mesh blobs everywhere; blobs are already dated outside the Hero's specific composition, so global life is now drift-only. If any implemented effect makes someone say "nice glass effect," it has failed — the target reaction is "this feels expensive," with no noun attached.

**Honest risks:**

1. **The cream question — the one decision requiring the user's eye.** `#F4F1EB` is warm cream, and it is part of the site's current character; §5.1 replaces it with a cool `#EFF2F7` per the brief. The alternative — keep surfaces warm-neutral and let the *lighting layer alone* carry all the blue — is arguably more distinctive (warm marble under blue daylight, rather than a cool-on-cool scheme). Build both as a token-swap side-by-side before committing. This is flagged, not decided.
2. **Backdrop-filter cost.** Many glass cards over a fixed animated canvas can hurt low-end GPUs. Mitigation: `backdrop-filter` only on cards that visibly overlap atmosphere; static frost fallback via `@supports`.
3. **Subtlety verification.** Every opacity here is below conscious perception, which means QA must be A/B (toggle the canvas on/off) rather than inspection — "can you feel the difference" is the test, and it needs multiple displays, because 0.04 on a calibrated P3 panel is 0.00 on a dim office monitor.
4. **Contrast compliance.** Text tokens are untouched and surfaces move ≤ 2%, so AA margins should hold, but §accessibility-standards checks re-run on `--text-secondary`/`--text-muted` over the new `--bg-secondary` before lock.
5. **What was deliberately left out:** parallax on the canvas (motion budget is frozen), per-section grain flavors (violates §10 — grain is locked), any gold/warm light source (the brief's blue family is the family; one warm light would read as an error, not an accent).

**Verdict.** Approve for implementation in the §11 order, pending the cream decision (risk 1) and a two-display subtlety check after item 3 lands.
