# Light Theme Atmosphere Bible
## Premium Ambient White Design System — VastraApp.ai

**Status:** Approved foundation · Final refinement pass applied 2026-07-12 — see Part II · **Implemented 2026-07-16** (§11 items 1–6: tokens in `src/index.css`, canvas in `src/components/AmbientCanvas.jsx`; item 7 cursor light deliberately not shipped per §II·7; item 8 local-rig trim not yet needed by eye)
**Scope:** Light theme only. Dark theme, layout, spacing, typography, content, animation timing, and component hierarchy are untouched.
**Note:** Part I is the approved foundation, amended in place where Part II overrules it. Every amendment is logged in Part II §6.
**Companion docs:** `ui-design-bible.md`, `motion-design-bible.md` (the empty `visual-language.md` / `motion-bible.md` skeletons were removed 2026-07-17)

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

*(An earlier third element — a separate "haze floor" gradient — was folded into the primary light's falloff in Part II §6. Two lights and a vignette light the room; a third named layer was inventory, not illumination.)*

### 4.2 Rules of light

1. **Low and slow.** No light layer above 0.08 opacity. All positional transitions ≥ 1200ms with the existing ease curves (`cubic-bezier(0.25, 0.46, 0.45, 0.94)` from `.hero-spotlight` is the house curve — reuse it).
2. **Light is always cool-blue family** (hue 185°–235°, see §9). Saturation stays low; hue does the differentiating.
3. **Light never sits on text.** Radial centers are placed behind or beside typography blocks, never centered on body copy (the Hero already does this correctly — the aura sits behind the heading, illuminating the *zone*, not the letters).
4. **Existing Hero and Photoshoot rigs stay.** They become *local* accents on top of the global canvas — the same relationship a spotlight has to daylight. Their opacities may need a ~20% trim once the canvas exists underneath, tuned by eye.

### 4.3 Cursor light (extends §Hero's existing language)

One global cursor-following radial in the ambient canvas: ~600px, `rgba(accent, 0.04)`, following the pointer with a 150–200ms lag (spring, not instant — instant reads as a flashlight, lagged reads as ambient reflection). Disabled on touch devices and under `prefers-reduced-motion`. It stays in the ambient layer only — it never tracks along card borders or highlights individual elements *(per-card cursor-border tracking cut in Part II §6 as a landing-page trend)*. Light theme only; dark theme keeps its current behavior unchanged.

---

## 5. Material Philosophy

**Every surface is a stone or a glass — nothing is "just white."**

### 5.1 Token evolution (light theme block only) — *amended per Part II §1*

| Token | Current | Final | Rationale |
|---|---|---|---|
| `--bg-primary` | `#FAFAF8` | `#F8F7F4` | Steps off maximum luminance while staying warm paper. The problem was brightness, not warmth — warmth is the material's character and it stays. |
| `--bg-secondary` | `#F4F1EB` (warm cream) | `#F4F1EB` — **unchanged** | The cream question is resolved: surfaces remain warm-neutral; all coolness lives in the lighting layer (Part II §1). |
| `--bg-glass` | `rgba(250,250,248,0.72)` | `rgba(253,252,249,0.66)` | Slightly more transparent so the ambient canvas shows through the frost. Warm-neutral, not cooled. |
| *(new)* `--bg-elevated` | — | `#FDFCF9` | Card face. One step *brighter* than the page — in daylight, raised surfaces catch more light. This single token creates the material hierarchy §2.3 says is missing. |

Undertone budget: **surfaces carry zero blue.** Blue enters only as light on top of them (ambient canvas, glass edges, shadows, interactive states — see Part II §2). A surface tinted blue is paint; the same blue arriving as a translucent layer is light. Only the second is in this system's vocabulary.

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
2. **Face** — `--bg-elevated` for opaque cards; `--bg-glass` + `backdrop-filter: blur(20px)` for glass cards. The ambient blue behind the card blooms faintly through the frost on its own — the "translucent" feeling, achieved honestly. *(A `saturate()` boost was considered and cut in Part II §6 — real frost does not saturate what's behind it.)*
3. **Border** — `1px solid rgba(42,91,150,0.10)`. One value, uniform. Together with the top keyline above it, this already reads as a lit edge; a gradient border on top of a keyline is two devices doing one job *(gradient borders cut in Part II §6)*.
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
2. **Base surface retune (§5.1).** Four token values, warm-neutral family (decision resolved in Part II §1). Kills the pure-white fatigue globally.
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

1. **The cream question — RESOLVED (Part II §1).** The alternative won: surfaces stay warm-neutral and the lighting layer alone carries all the blue. §5.1 has been amended accordingly. Warm marble under blue daylight, not a cool-on-cool scheme.
2. **Backdrop-filter cost.** Many glass cards over a fixed animated canvas can hurt low-end GPUs. Mitigation: `backdrop-filter` only on cards that visibly overlap atmosphere; static frost fallback via `@supports`.
3. **Subtlety verification.** Every opacity here is below conscious perception, which means QA must be A/B (toggle the canvas on/off) rather than inspection — "can you feel the difference" is the test, and it needs multiple displays, because 0.04 on a calibrated P3 panel is 0.00 on a dim office monitor.
4. **Contrast compliance.** Text tokens are untouched and surfaces move ≤ 2%, so AA margins should hold, but §accessibility-standards checks re-run on `--text-secondary`/`--text-muted` over the new `--bg-secondary` before lock.
5. **What was deliberately left out:** parallax on the canvas (motion budget is frozen), per-section grain flavors (violates §10 — grain is locked), any gold/warm light source (the brief's blue family is the family; one warm light would read as an error, not an accent).

**Verdict.** Approve for implementation in the §11 order, with a two-display subtlety check after item 3 lands. The cream decision (risk 1) is resolved in Part II.

---
---

# PART II — Final Refinement Pass
## Creative Director's pre-engineering review · 2026-07-12

Part I stands. This pass adds no visual effects. It finalizes the one open architectural decision, formalizes hierarchies that prevent future drift, and removes what a second look revealed as decoration. Optimized for restraint, longevity, and calm — not richness.

---

## II·1. Surface Temperature Philosophy — FINAL

**Warm Neutral Materials + Cool Ambient Light.** Decided, closed.

Surfaces are white marble, premium paper, ceramic, brushed aluminium — warm-neutral, zero blue in any fill. Blue exists only as *light arriving in the space*: the ambient canvas, glass edge borders, shadow tint, interactive states, cursor light, atmospheric haze. The AI is light entering the room, never paint on its walls.

Why this is the more timeless choice:

1. **Pigment dates; light doesn't.** Blue-grey surface palettes are the signature of a specific era of SaaS design and will look like that era in five years. Warm paper, marble, and ceramic are what premium physical materials have looked like for centuries — they have no expiry date. By keeping all blue in the lighting layer, the "AI identity" can be retuned, dimmed, or re-hued in the future without repainting a single surface: the longevity is structural.
2. **Contrast is what creates atmosphere.** Cool light on cool surfaces is a color scheme. Cool light on warm material is *dimension* — the eye reads two temperatures as two physical phenomena (a room and its daylight) instead of one flat aesthetic. This is precisely how museum and luxury-retail lighting works: warm stone, cool wash.
3. **It unifies the two themes into one place.** The dark theme's bases (`#0F0E0C`, `#1C1A17`) are *warm* blacks under cool blue accents. Warm-white surfaces under the same cool light make the light theme the same room at daytime — one material world, two times of day. Cooling the light surfaces would have made the themes two different buildings.

Enforcement: the §5.1 undertone budget is now absolute — surface fills carry zero blue. Any blue that appears must be attributable to a named light source in §II·3.

---

## II·2. Light Temperature Hierarchy

Five levels. As the level rises, **permitted area shrinks and permitted intensity rises** — the inverse area–brightness law. A large dim thing is atmosphere; a small bright thing is a signal; a large bright thing is forbidden.

| Level | Name | Temperature | Peak opacity | Saturation | Lives in | Never appears |
|---|---|---|---|---|---|---|
| 1 | **Material lighting** | Neutral-warm | n/a (it *is* the surface) + white keylines up to 0.65 | none | All surfaces, top edges of cards and chrome | As a color; L1 is the only warm level |
| 2 | **Environmental light** | Cool blue, 185°–235° | 0.08 | low | Ambient canvas, local rigs, vignette-adjacent haze | Inside cards, on foreground elements, on text |
| 3 | **Glass reflection** | Ice blue, heavily desaturated | 0.18 | very low | Card borders, glass edges, chrome edges — *edges only* | As a fill of any area |
| 4 | **Interactive glow** | Luminous azure (`--gold-bright` `#4A7FC0`) | 0.25 | medium | Hover/focus border brighten, shadow deepen, pressed states | At rest; persisting after the interaction ends |
| 5 | **Cursor / AI energy** | Brightest cool accent | small-area, transient | highest in system | Cursor radial; live AI activity inside demo frames (scan beam, Sam's voice pulse, MIS thinking) | Statically; in more than one place at once outside demos; anywhere on touch |

The hierarchy's purpose is that any future contributor can classify a proposed effect in ten seconds: *what level is this?* If it doesn't fit a level, it doesn't ship. If it fits a level but violates that level's "never" column, it doesn't ship. Consistency stops depending on taste and starts depending on a table.

Reading it as a story: the room is warm (L1), the day is blue (L2), the glass catches it (L3), things respond when touched (L4), and the AI itself is the brightest living thing in the space (L5) — brightest precisely because it is smallest and most transient.

---

## II·3. Lighting Source Hierarchy

Every photon on the page must come from one of six named sources. Priority is visual dominance, first to last:

1. **Primary Ambient Light** — the canvas radial (Part I §4.1). ~120vmax, gradient-falloff blur (no filter), opacity 0.05–0.08, drifts on 20–30s tempo, repositions per section over 1.5–2s. Level 2. *Responsibility: the day.* It is the only source that defines the section identities.
2. **Secondary Fill Light** — the counter-radial. Opposite side, ~0.03, same tempo, follows the primary a beat behind. Level 2. *Responsibility: spatial credibility.* Never differentiated per section — it fills, it doesn't perform.
3. **Architectural Accent Light** — the existing local rigs: hero spotlight, photoshoot `--studio-light`. Fixed to their sections, slow or static, Level 2–3. *Responsibility: featured objects.* No new accent lights may be added without retiring one — the count is capped at the current two.
4. **Interactive Lighting** — hover/focus responses (Part I §7.5). Zero blur radius growth, zero movement — only intensity changes, 400ms. Level 4. *Responsibility: response.* It never initiates; it only answers the visitor. A surface that glows unprompted has broken the contract.
5. **Cursor Lighting** — the lagged 600px radial (Part I §4.3). Level 5, ambient layer only. *Responsibility: presence.* The room noticing you — which is why it lags: reflections follow, flashlights point.
6. **AI Activity Lighting** — light *emitted by the AI demonstrations themselves*: the image-search scan sweep, Sam's voice pulse, MIS thinking states. The only diegetic source — it exists inside the fiction of the demo. Level 5. *Responsibility: life.* Hard rule: demo light never bleeds past its demo frame. The workspace glows; the page does not glow back.

Opacity philosophy across all six: intensity is inversely proportional to area (§II·2) and to permanence — the longer a light persists, the dimmer it must be. The two eternal sources (1, 2) are the dimmest things on the page; the most vivid (6) lives only for the seconds a demo state lasts.

---

## II·4. The Dead Zone Rule

**Official rule: no full viewport, at any scroll position, may consist of uninterrupted flat background — and no viewport may contain more than two perceptible light sources plus grain.**

Both halves are binding. The first kills dead zones; the second stops the cure from becoming decoration.

- **Acceptable density:** exactly one primary gradient crossing every viewport (guaranteed by construction — the 120vmax canvas radial plus vignette covers every scroll position), at most one additional perceptible source (fill light or a local rig). Grain and vignette are exempt from the count: they are air, not lights.
- **Acceptable spacing:** primary light centers of adjacent sections sit ≥ 60vh apart vertically and alternate sides (Part I §8), so no two viewports present the same geometry, and no viewport catches two section-lights at similar strength.
- **Acceptable frequency:** atmospheric *change* happens at section boundaries only (one interpolation per boundary) plus the constant 20–30s drift. Nothing else moves. A visitor idling on any viewport should register at most one barely-moving thing.

Compliance test: screenshot any viewport, apply a strong levels adjustment. Pass = visible gradient structure appears (no dead zone) and no more than two distinct light shapes appear (no decoration). This is checkable in QA without a designer present — the rule survives the people who wrote it.

---

## II·5. Negative Space Philosophy

**Whitespace is lit air, not blank paper.**

In this system, no region of the page is ever outside the environment: every "empty" area sits inside the vignette, under the ambient canvas, beneath the grain. Emptiness therefore always carries a 1–2% luminance gradient across it — imperceptible as an effect, unmistakable as a feeling. That is what "it breathes" means operationally: whitespace participates in the same slow drift as everything else, because it is made of the same air.

The distinction from typical SaaS whitespace is what the space *is*:

- SaaS whitespace is **margin** — a separator whose only property is width. It's the absence of content, and it reads as the page not being used. This is why SaaS sites fear whitespace and fill it with badges and floating UI screenshots.
- Luxury whitespace is **room** — the space *around* an object in a gallery. It has material (the wall), light (the wash), and depth (the vignette). It reads as expensive precisely because someone chose to light three square meters and place one object in them.

Practical consequences: never fill negative space with content to "fix" it — light it (the Dead Zone Rule already does). Never let a section's padding fall outside the atmosphere — impossible by construction with a fixed canvas. And headline breathing room (Part I §4.2.3's "light beside, never on, typography") is the flagship case: the space around the AIEmployeeTitle headings is where the atmosphere is most felt, because it is where the least is happening.

---

## II·6. Restraint Amendments — change log of this pass

Reviewed the full Part I proposal against one filter: *architectural or decorative? timeless or trendy?* (Standard: Rams, Ive, museum lighting, Vision Pro's environmental realism — not landing-page fashion.)

**Cut or simplified (amended in place in Part I):**

1. **Cool-tinted surfaces** (§5.1) — replaced with warm-neutral finals. Blue paint pretending to be blue light. The largest correction of the pass.
2. **`saturate(1.1)` on card frost** (§7.2) — cut. Real frosted glass doesn't saturate what's behind it; the boost was a digital tell.
3. **Gradient card borders** (§7.3) — simplified to a single uniform 1px edge. The white top keyline already says "lit edge"; two devices for one job is ornament.
4. **Cursor light pairing with card borders** (§4.3) — cut. Spotlight-border tracking is the most recognizable landing-page trend of the current cycle; the cursor light stays purely ambient.
5. **The "haze floor" layer** (§4.1) — folded into the primary light's falloff. Three named background elements where two suffice was inventory, not lighting.

**Reviewed and deliberately kept:**

- **Film grain** — kept. It is engineering (gradient dithering) that happens to be atmosphere; removing it would re-expose banding.
- **Counter-light** — kept. It is the difference between a lit room and a decorated page; cutting it would save one gradient and cost the spatial illusion.
- **Top keylines and blue-tinted shadows** — kept unreservedly. They are the two most physically honest devices in the system.
- **The six-hue section table** — kept, with its existing guardrails (≥12° adjacent separation, 185°–235° family) reaffirmed as the only thing standing between "environmental identity" and "theme park."

---

## II·7. Final Creative Director Review

The Ive questions, answered honestly:

**"What would I simplify?"** Done above — five cuts in §II·6. Beyond those, the system now has exactly three moving ideas (a canvas, a material set, a response model) and everything else is a parameter of one of them. Simplifying further would remove function, not noise.

**"What would I remove?"** The strongest remaining candidate is the cursor light. It survives because it is the one moment the environment acknowledges the visitor — but it is explicitly the first thing to cut if implementation reveals it competing with content. It is priority 7 of 8 for exactly this reason: the system must be complete without it.

**"What feels too obvious?"** The per-section hues, if implemented at the top of their allowed ranges. The defense is procedural: sat/opacity ceilings are locked constants, and the §II·4 levels-adjustment test catches any tuning drift. If a visitor can name a section's color, the tuning has failed even if every number is within spec.

**"What feels too digital?"** Anything that moves faster than architecture. The remaining motion inventory: 20–30s ambient drift, 1.5–2s section interpolation, 400ms interactive response, 150–200ms cursor lag. Each maps to a physical referent (weather, walking, materials responding, reflection). Nothing pulses, spins, or loops on a perceivable beat. That inventory is now closed — additions require retiring an entry.

**"What would make the experience calmer?"** Less certainty, more air: the final tuning direction for every constant in this document is *downward*. Implementation should start each opacity at the specified value and then reduce until the effect disappears, then step back up once. The specified numbers are ceilings, not targets.

**Final verdict.** The system is finished when a visitor spends four minutes on the page, cannot name a single visual effect, and afterwards describes the site with a word like *calm*, *expensive*, or *considered*. It should feel less like a website and more like a beautifully lit AI design studio — a space someone lit on purpose, for you. Approved for engineering, §11 order, ceilings-not-targets.

---
---

# PART III — Surface Temperature Amendment · 2026-07-16

**Owner decision, overriding §II·1:** surfaces move from warm porcelain to **cinematic paper white** — neutral-cool, never pure white. The client reviewed the implemented warm-marble pass and asked for a paper-white tone with the same soft ambient lighting. Everything else in Parts I–II stands: the lighting architecture, shadow recipes, opacity ceilings, and the rule that blue arrives as light, not paint (the surfaces now sit *near* neutral with a whisper of coolness — they are paper, not blue paint).

Amended token finals (light block): `--bg-primary #F6F7F9`, `--bg-secondary #F0F2F5`, `--bg-glass rgba(252,253,255,0.66)`, `--bg-elevated #FCFDFE`. Ambient primary softened and lifted (`38% sat / 0.07`), counter-light `24% / 0.035`; vignettes re-tinted from warm black to cool ink (`rgba(13,18,28,…)`). Dark theme untouched.
