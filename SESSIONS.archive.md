# Sessions archive (2026-10-31 → 2026-12-18)

Moved out of SESSIONS.md on 2026-12-14 to keep it small. Read only if a past detail is needed.

## 2026-10-31 — Astro scaffold + About page
- Astro 7 minimal, no UI framework. About page ported from Framer `/about`.
- Flower trail: `src/scripts/flower.ts` (vanilla port of Framer `flower/Flower_p5.tsx`), loaded on idle, skipped under reduced-motion, pauses its loop when no flowers are alive.
- p5 slim build in `src/scripts/p5-slim.ts` (≈218 KB gzip vs 365 KB full; also drops friendly-errors' jsdelivr fetch).
- p5 ~2.2 + p5.brush 2.1.0-beta pinned exactly (same as live Framer).
- Weather widget → time only (IST, no location, no API). Portrait 340px desktop / 140px phone, unblended (matches live). Fonts: Google Sans Flex body, Geist Mono heading, Geist Pixel tagline. TODO bio slots removed; bio copy in `src/content/about.ts`.
- "grow" mode (`src/scripts/flower-grow.ts`, toggle `FLOWER_MODE` in `about.astro`): live ring-by-ring flowers, endless unique, gesture → form, grows centre-out, hold 4s then fast fade. Piyush likes it.
  - Fade v1 global alpha veil → grey ghosts. v2 additive global wash → went away too fast. v3 additive wash per flower circle → visible circular cut-outs over neighbouring flowers (he called it weird).
  - **v4 (in progress, currently BROKEN — no strokes visible):** each flower gets its own `p.createFramebuffer` layer, the screen is recomposed each frame with tint-alpha fade. The layers and compositing are confirmed working (plain p5 shapes show). The p5.brush strokes don't land in the layer because brush buffers strokes and flushes them at `postdraw`, after `layer.end()`, so they hit the main canvas and get cleared.

**Next micro-task:** make p5.brush flush inside each flower's framebuffer. Try in this order:
1. Set `window.p5 = p5` inside `p5-slim.ts` so brush's addon actually registers.
2. Force a flush before `layer.end()`. Options: draw a tiny `brush.wash` polygon (its draw path calls `flushActiveComposite`), or trigger a `brush.set` colour change.
3. Last resort: draw each ring onto the main canvas, then `layer.copy` it.

If it fights back, fall back to `FLOWER_MODE = "stamp"`. Then: write the one-line research interest in `src/content/about.ts`.

## 2026-11-03 — 404 "Path home"
- Inspired by LucasHJin/halftone-flowers (React + WebGL2, MIT) but our own vanilla code, no React/deps: `src/pages/404.astro` + `src/scripts/halftone-path.ts`.
- Canvas2D draws a greyscale scene at half res (faint ground patches, the 404 printed where the transparent `<h1>` sits, flowers); one WebGL2 pass turns it into a rotated dot screen in `--black-900` / `--grey-600`.
- Pointer trail plants flowers (daisy/poppy/bell/grass) every `spacing` px, speed → stem height; pause → one big poppy; tap → burst; flowers lean away from the pointer and sway; >`maxFlowers` → oldest wilt.
- Idle 3 s → ghost path meanders from where you stopped (or from the 404) to "← back home", which gets `.beckon` (underline) on arrival.
- Reduced motion → still, pre-grown path to the link. No WebGL2 → plain-text 404 (body never gets `.halftone`).
- Verified: build + playwright-core (from `W:\Claude -Pro\Tangaliya Hand Draw\node_modules`) drag/idle/mobile screenshots, no page errors.

- **Riso colour** (`CONFIG.mode = "riso"`, default): scene canvas stacks greyscale plate bands (pink, blue, later yellow), all plain source-over (no Canvas2D blend modes); shader screens each plate at its own angle (15° / 75°), knocks blue 1.5px off register, multiplies inks on white. Petals pink (20% purple overprint), centres purple, stems/grass/ground blue, 404 = blue + pink pull offset 5px. `mode: "mono"` = the original black/grey.

- `?perf` shows per-stage frame timings. Headless on the RTX 4060: ~1.5 ms work/frame, but ~1 in 8 runs dropped into a 44 ms mode (likely 2D canvas falling back to CPU). Piyush saw some stutter, then said it's fine. If it returns: remove per-frame closures/string building in `drawFlower`/`grey`, cache the 404 font + rect, try `willReadFrequently` on the scene canvas.

- **Earned yellow:** third riso plate (`inkC` yellow, 0°). Flowers you plant yourself count (`earned`; ghost path doesn't); between `yellowStart` (30) and `yellowFull` (140) the plate fades in: grass/stems/leaves overprint green, centres purple → gold, petals split pink / orange / pink→yellow (`warm`). Reduced motion shows it full.
- **Butterfly guide** (`butterfly`, `butterflySize` 1.8): damped-spring flight with flutter — waits by the 404, lazily trails the pointer, flies just ahead of the ghost path when you idle, lands left of "← back home". Pink upper / purple lower wings, blue body, yellow eyespots once earned.
- Fixed: a long pointer jump piled every flower for that distance onto one point (now spread along the segment; jumps > 240px reset instead).

- **Butterfly free flight:** it now wanders the whole screen on a slow, non-repeating sine loop (`butterflySpeed`) and sows flowers on the ground below its path (its own walker, every `butterflySow` = 55 px; doesn't earn yellow). Idle → still leads the ghost path home, rests on the link `butterflyRest` = 5 s, then takes off again. `walker()` now takes a spacing.

- **Butterfly flight, calmer:** spring + big flutter offsets replaced by steering — cruise ≤ `butterflyCruise`, eases into turns, slows on arrival, heading turns gently; drawn-only soft bob; wingbeats 6.5 rad/s with periodic open-wing glides. Tried 42 px/s (too slow) → settled on **`butterflyCruise` 70, `butterflySpeed` 0.7, turn rate 1.2** — Piyush: "this is good".
- Fixed: stray pink/blue dots in the bottom-right corner. Flowers grown above the top edge spilled into the previous plate band of the stacked scene canvas. Bands now have a 240 CSS px gap (`uBandStep`/`uBandH`) and samples are clamped inside their band (`uBand`).

**404 status:** signed off by Piyush (2026-11-03). Architecture notes are in `CLAUDE.md` → "404 page". Nothing committed.

**Next micro-task:** back to About "grow" v4 — make p5.brush flush inside each flower's framebuffer (steps listed in the 2026-10-31 entry above). After that, start `/` (Home redesign).

## 2026-11-13 — Case studies port: /branding + /sukhisoul
- Source: Framer project via the Framer MCP (read-only, no edits; open with the full URL `https://framer.com/projects/Portfolio--TYbVFoqupMNceQw99BVA`). Shared Framer components ported: `navbar_2` → `src/components/case/Nav.astro`, `next_proj` → `NextProject.astro`, `footer _sectype 2` → `Footer.astro`, `TextBlurEffect` (Piyush's code component) → `BlurMark.astro` (same SVG filter + timings in vanilla JS), `HoverTextHighlight` → CSS `.wipe`, icons → `Arrow.astro`.
- `src/layouts/CaseLayout.astro` + `src/styles/case.css`: Satoshi scoped to case pages (About unchanged — verified by pixel diff; only the live clock differs). Lenis `1.3.27` (exact pin) with `anchors: true`, skipped under reduced motion.
- **Satoshi licence (ITF FFL, in the Fontshare zip):** self-hosting on our own site is allowed; files must stay unmodified. It also forbids redistributing the font files via repositories → **if this repo is public, keep `public/fonts/Satoshi-*.woff2` out of git** (decide before first commit).
- /branding: copy in `src/content/branding.ts`, 24 images in `src/assets/case/branding/` (descriptive names + new alt text; Framer had none), marks in `src/assets/case/marks/`. Desktop layout from the Framer tree; phone values from Framer's phone overrides (exact). Framer quirk kept: on phone only "Creative Direction" drops to 1rem.
- Verified: build ✓, 0 page errors, 0 failed requests/broken images at 1440/810/390; heights vs Framer 13360/13589, 9292/9435, 6423/6461; all 30 expected text blocks present; Back to top lands on the hero with Lenis.
- Typo fixes so far: tag "Surbhi Bakery" → "Surabhi Bakery"; "modern bakeries.." → "modern bakeries.".
- Known dead links until those pages are ported: Next Project → /okcupid (branding), /crd (sukhisoul); nav "Work" → /#okcpid01 (Home not built).
- Verification scripts now live in `scripts/verify/` (README there): verify, rects, imgs, textcheck, backtotop, shot + the Framer breakpoint-diff program.
- /sukhisoul: copy in `src/content/sukhisoul.ts` (inline bold/italic/links as `Seg[]`, rendered by `src/components/case/Rich.astro`), 25 images in `src/assets/case/sukhisoul/`, page `src/pages/sukhisoul.astro`. Framer breakpoints: Desktop 1400–1599, Desktop 2 ≥1600, Tablet 810–1399 (hero only), Phone <810 (all ~60 overrides diffed from Framer's Phone breakpoint). Framer's hidden duplicate "How we started" block not ported.
- **Verified against the LIVE Framer page by measuring element boxes** (not full-page screenshots — Framer re-lays out when the viewport is resized to page height, so full-page captures drift): text and image positions match within ~5 px top-to-footer at 1600 / 1440 / 390; page heights 12019/12021, 11504/11507. every line of live Framer's rendered text (typo fixes applied) is present on both pages (104 sukhisoul, 31 branding), 0 errors, 0 broken images at 1600/1440/1000/810/390. Back to top lands on the hero in real Chrome (wheel, End key, jump); the old SwiftShader check undershoots — harness timing, not the site.
- Sukhisoul typo fixes: "Useability tests" → "Usability tests"; "and them iterating" → "and then iterating"; "no clear way in" → "No clear way in"; "No Proper undo" → "No proper undo"; "ongoing. this flow" → "ongoing. This flow"; "Will update soon !" → "Will update soon!"; "checkout the website" → "check out the website". User-research quotes untouched.
- Flagged, NOT changed (needs Piyush): "Checkmarks are they carry a universal meaning." (words missing); the user-flow board is captioned "Information Architecture" (same as the IA image above it).
- Deliberate deviations from live Framer (Framer bugs at tablet widths): never break inside a word — footer "Let's connect." (6rem everywhere above phone, like Framer, but Framer goes "connec / t." below ~860px), big titles and card titles (Framer: "Problem/s", "Optimisati/on"); the "Project Overview" label wraps instead of clipping to "Project Overv" (~1000px); sukhisoul research stats wrap under the paragraph instead of overlapping it (810–1399).
- Removed the earlier footer rule that dropped "Let's connect." to 4rem below 1440 — no Framer page uses that tablet variant; it made both pages wrong from 860 to 1439px.
- Branding fixes found by box-measuring it against live Framer (its earlier sign-off was height + text only): Vision text top-aligned with its image (was centred, 221px off); the gapped image pair keeps 50% images and overflows 12px each side (phone: 1fr each); hero text never breaks at hyphens (Framer's line effect wraps words in spans). Shared fixes: phone NextProject icons 14px; nav `<li>` strut removed (+4px on phone). Branding now matches live Framer within ~2px at 1440/1000/810/390.
- **Live Framer bug to tell Piyush about:** branding's appear effects start images 400–600px to the right; on screens narrower than that offset they never intersect the viewport, so they never animate in — on phone every image below Vision stays blank, at 810 the right-hand images are missing. (The Astro port has no appear effects, so all images show.)
- **Skipped by Piyush's decision (2026-11-13):** branding's Framer appear effects (~20 nodes: hero text line reveal on mount, tags rise in, images slide in from the right with skew + fade on scroll-in, 0.6s). Sukhisoul has none.

**Next micro-task:** fix the "Checkmarks are …" sentence (needs Piyush's wording). Then the next case study (`/crd` or `/okcupid`, both currently dead links).

## 2026-11-14 — Case study port: /crd (Khadi wool of Bikaner)
- Framer page `biWJh9jvy` → `src/pages/crd.astro` + `src/content/crd.ts`, 19 images in `src/assets/case/crd/` (descriptive names, new alt text, no EXIF/GPS). Two huge originals downscaled to 2560 px wide (abstract photo was 8192 px / 21 MB, khadi-products JPG 5712 px); the rest are Framer originals.
- Breakpoints: Desktop ≥1440, Tablet 810–1439 (only changes the tag row: 76%, tags 1fr), Phone <810 (every override diffed).
- Layout notes: title + team facts sit in a **sticky** left column (Framer `positionStickyTop: 0` — its `top: 80px` is unused) beside a 55% research column; `.main` uses `overflow: clip` so sticky works. Framer's empty frame under the abstract photo still takes 17 px (`.spacer`). Field-work grid rows are all as tall as the tallest cell (`grid-auto-rows: 1fr`), cells top-aligned. Phone: abstract drops to 16px but its bold run keeps 20px (Framer quirk, kept).
- Next Project → `/branding`; Back to top → `#crdhero`, which Framer puts on the **tag row under the hero image**, not the page top (kept as-is — Piyush's call, 2026-11-14).
- Verified vs live Framer by box diff (new `scripts/verify/boxdiff.cjs`) at 1440 / 1439 / 1000 / 810 / 390: everything within 1–2 px apart from the deviations below; textcheck 87/87 lines; 0 page errors / broken images; sticky pins at the same scroll positions; Lenis back-to-top lands on the anchor.
- Typo fixes: "interview with shepards" → "shepherds"; "understaind the process" → "understanding the process"; abstract paragraph Framer splits mid-sentence ("markets and / information") joined into one → everything below the abstract sits 24 px higher at desktop (one line fewer).
- Deliberate deviations (Framer bugs at tablet widths): field-work captions wrap instead of being clipped by their column (rows ~17 px taller at 810–1000); "Scope and Limitations" wraps instead of being clipped at ~810; artisan names never break mid-word.
- Flagged, changed (needs Piyush's OK): on phone Framer shows "Sohanlal ji" at 16px while the other five names are 11px — ported all at 11px.
- Flagged, NOT changed (needs Piyush's wording): Scope paragraph 2 "…the ecosystem's social dynamics a foundation for more sustained research…" (missing dash/comma).
- Not ported (standing no-effects rule): crd's two on-mount effects — hero image scales from 0.9 + fades in; title line-reveal with blur (BlurMark-like). Unlike branding's, these work on live Framer.
- Shared nav / footer / next_proj use the same phone variants as sukhisoul (checked); phone "Read More here" link hugs its text like Framer.
- Lesson: in Astro scoped CSS a `.main ul {padding:0}` reset (and even `.main :where(ul)`) outranks a single-class rule like `.field-grid {padding…}` — reset lists per class.

**Next micro-task:** Piyush checks /crd in Chrome (`npx astro dev`, http://localhost:4321/crd). Then `/okcupid` (last case study; branding's Next Project still points there).

## 2026-11-14 — Case study port: /okcupid (last case study)
- Framer page `NsNf_ByHI` (446 nodes, ~26 sections) → `src/pages/okcupid.astro` + `src/content/okcupid.ts`, 32 images in `src/assets/case/okcupid/` (Framer originals, descriptive names, new alt text, no EXIF/GPS). Next Project → `/sukhisoul`; Back to top → `#okcupid_hero` (the hero section).
- Breakpoints: Desktop 1440–1599 (primary), Desktop 2 ≥1600 (approach pills/sizes, journey layout, gaps), Tablet 810–1439 (hero phones, existing-flow stack, photo grid fills), Phone <810 (~210 overrides, all ported). Framer **reorders children on phone** in 3 places (Users stats above research goals; "User Flow we choose" pill above the steps; idea-5 text above its images) → CSS `order`. Found with a replica-vs-original child-order diff in `mcp__framer__exec`.
- Framer components flattened: `wire1` is pinned to its static "Variant 6" (row of 6 phones; tablet/mobile variants only change padding/gap); `userscroll_trig` is a static 2×2 photo grid, a fixed 1440px frame centred/clipped on desktop.
- Auto-fit titles ("Discovery", "Conceptualization", "Refined Mobile App"): Framer scales them with an SVG viewBox to fill the box → `container-type: inline-size` + `font-size` in `cqw` (24.889 / 13.327 / 12.054). Matches live within 1px at every width.
- `Rich.astro` gained `w` (run weight) and `k` (run class) + `c` on any run; existing pages unchanged (all four text checks pass).
- List numbers are Framer's own (`<ol start>` per item; ideas 2/3 interleave 1,3 | 2,4 on purpose or not — kept). The number takes the weight of the item's first run (`.bm`), checked against live for all 26 markers.
- Verified vs live Framer: page height identical at 1599 / 1440 / 1439 / 1000, ±2px at 1920 / 1700; boxes within 1–2px; textcheck 185/185; 0 errors / broken images; Lenis back-to-top lands on the hero. Phone/810 differ only by the deviations below.
- Typo fixes: "Initial testing of Okcupid App" → "OkCupid"; "User intreview insights" → "interview"; "Usuability testing" → "Usability"; "Useability Tests" → "Usability Tests"; idea-5 item 4 had a stray closing quote → `"Why this a Match?" panel`.
- Deliberate deviations: (1) Framer's ≥1600 layout swaps idea 4's heading with a list item (heading reads "Fix anything before going live") — we keep the ≤1599 version everywhere; (2) on phone Framer shows "Dealbreakers pinned at the top" twice in idea 5 — duplicate not ported; (3) at tablet widths the affinity-card titles break mid-word in Framer ("Onboardi/ng", "Quality/Tr/ust") — ours use soft hyphens + a break after "/" so they stay inside the card (cards shorter → page 59px shorter at 810); (4) captions/names never break mid-word (narrow idea-2 column at ~1000).
- Deviation (Piyush's call, 2026-11-14): on phone Framer shrinks only the second run of idea-5 items 2–4 to 1.2rem (mixed sizes in one sentence); we keep the whole item at 1.5rem. (`Rich`'s `k` class hook stays for future per-run quirks.)
- Flagged, NOT changed (needs Piyush): "-After understanding why…" starts with a hyphen; "Mobile number login replaces email Reducing fake accounts at the source" (missing punctuation); "Cupid prompts go beyond "About Me" they let…"; "Key Findings of what people look in people"; captions "(jaladhi)" / "(maanya)" lowercase and no space before the bracket.
- Not ported (standing no-effects rule): okcupid's on-mount effects — hero label + title text reveal, fade/rise of the hero paragraph and of the phones row. They work on live Framer.
- **Framer renders a paragraph's trailing space as `&nbsp;`** — glued to the last word, so it can push that word to the next line (okcupid journey text at ~600px) and widens pills/tags (crd "Ethnographic Study", "field notes"). Content now carries `\u00A0` exactly where Framer has a trailing space (okcupid + crd).
- **Shared footer fix (all case studies):** the phone number and both emails are pure black links on live Framer (we had them grey / black-900), and the phone number keeps Framer's double space ("+91  917"). Found by the new `LOOK=1` style compare; now matches at 1440 and 390.
- Verify tooling: `boxdiff.cjs` now also compares weight/style/colour with `LOOK=1`; `verify.cjs` no longer hangs on lazy images hidden at that width; `textcheck.cjs` ignores soft hyphens.

**Next micro-task:** Piyush checks /okcupid in Chrome (http://localhost:4321/okcupid) and answers the flagged copy questions. Then the Home (`/`) redesign — all four case studies + About + 404 are ported, so every case-study link now resolves except nav "Work" → `/#okcpid01`.

## 2026-11-14 — Research case study (sleep / systems thinking) designed in Figma
- Figma file `MPYqYQENRBHMmotJcWXIOi`, page `research` → frame `Case — Sleep Systems (1440)` (58:17). 16 auto-layout sections, all text live; styles `Case/*` (text + paint). Font = Google Sans Flex + Geist Mono (Satoshi not installed in Figma).
- Structure: Meadows' *Thinking in Systems* (stocks, loops, delays, traps, 12 leverage points) + Design Council phases (Explore → Reframe → Create → Catalyse) + HBS-style decision point/open questions + "Because → So" bridges between sections.
- 7 map photos placed (FIT). Hero "My role" still = `[add your role]`.
- Shaky claims kept at Piyush's request (WHO/cocaine, binaural 73%/97%, DBS, 40–55% deaths).
- Source material: `Gp portfolio/Research page/sleep cycle system thinking/systme thinkng/` (jury ppt, end-term PDFs, map photos, refs: Meadows, Murphy & Jones, Mezirow, Uleman 2026). Course book: Meadows epub in `W:\books\`.
- **Concept flows** (frame `Flows — Concept screens`, 68:2, x=1640 on `research` page), style from Piyush's refs `image 16`/`image 17` on that page (frosted grey, pill buttons, gradient data cards, big mono numerals):
  - Flow A sleep debt: A1 Morning (−2.4 h) · A2 Debt over week (+3.0 added / −0.6 paid back) · A3 Body clock (24 h dial, actual vs optimal) · A4 Evening stimulation · A5 Tonight's recovery + Mezirow reflection prompt.
  - Flow B digital friction: B1 Set limit · B2 Limit reached · B3 Level 1 (14 × 7) · B4 Level 4 ((48 ÷ 6) × 13 − 27, night mode) · B5 Night summary → links to Flow A.
  - Numerals in Geist Mono (Geist Pixel not installed in Figma); icons are placeholder dots/glyphs; app names are text on gradient tiles, no logos.
  - The case study's 4 former placeholders (3× Oura, 1× friction) now hold **PNG snapshots** of A1–A3 and the B row — re-export after editing the flows.

**Next micro-task:** Piyush art-directs the case study + flows in Figma and fills "My role"; re-snapshot the flows into the case study; then build the research case route in Astro from frame 58:17.

## 2026-11-14 — Site audit + accessibility fixes
- Full audit (performance, UX, accessibility, interactions, writing) in `AUDIT.md`, prioritised P0–P3. Accessibility section is now done; the rest is open.
- **Contrast (WCAG AA):** only the failing greys darkened, each with an `a11y: was …` comment next to it so it's easy to revert by eye:
  - tag chips `rgb(116)` → `rgb(94)` on `#e1e1e1` (branding hero tags, sukhisoul overview tags), 3.6 → 5:1
  - labels/fact terms `rgb(142)` → `rgb(115)` (sukhisoul `.label` + `.fact dt`, crd `.fact dt`), 3.3 → 4.7:1
  - sukhisoul "Insights" chip `rgb(124)` → `rgb(102)`; big titles `rgb(164)` → `rgb(146)` (large text, 3:1); problem-card text `rgb(61,136,167)` → `rgb(55,123,151)`
  - okcupid Reflections/Learning body `rgb(139)` → `rgb(115)`
- **Tap targets ≥ 24px** (WCAG 2.2): nav links, logo, Back to top / Next Project, footer emails/phone/small links and footer buttons get 4px invisible padding top and bottom cancelled by −4px margin (`case.css`, `Footer.astro`); About's Are.na link gets inline padding. No visible movement.
- **Semantics:** `/branding` hero name is now the page's `<h1>` (inline, same look); sukhisoul + crd fact lists are now valid — outer `<div class="facts">`, each row its own `<dl class="fact">`.
- **Links:** every `target="_blank"` link carries a screen-reader-only " (opens in new tab)" (`.sr-only` in `global.css`); `mailto:`/`tel:` links no longer open a new tab (footer emails, phone, "Mail" button).
- Result: axe-core 0 violations on about, branding, sukhisoul, crd, okcupid, 404 at 1440 and 390.

**Next micro-task:** Home (`/`) + About content (AUDIT P0). Then the performance batch: lazy-load + shrink `labo.svg` (621 KB), preload Satoshi on case pages instead of Geist Mono (fixes okcupid CLS 0.145).

## 2026-11-14 — Performance batch
- **Footer ラボ mark:** `labo.svg` (621 KB of traced brush paths) stays as the master; the footer now imports `labo.webp` — a lossless 4× (1336px) render, 43 KB, pixel-identical to the SVG at display size. SVGO wasn't usable: 1-decimal precision still 160 KB, 0-decimal visibly distorted the strokes. `BlurMark` images are `loading="lazy" decoding="async"`; the melt filter still works.
- **Font preloads:** `Base.astro` takes `preloadFonts` (default Geist Mono). `CaseLayout` preloads Satoshi Regular/Medium/Bold instead; About adds Google Sans Flex. okcupid load CLS 0.145 → 0.
- **About flowers:** the p5 sketch (~700 KB) now downloads on the first `pointermove`/`pointerdown` instead of on idle, and never under Data Saver. Initial About JS 701 KB → 3 KB.
- **okcupid scroll shift (found during this pass):** the affinity map was shrink-wrapped until its lazy image loaded, then grew ~230px mid-scroll. `.afb .fig` + img are now `width: 100%` (their final size anyway). Page height is now identical before and after scrolling at 1440/1000/390.
- **Share tags:** every page has og:type/site_name/title/description + twitter:card; About got a meta description. `canonical`, `og:url` and `og:image` are wired (`ogImage` prop on Base) but only appear once `site` is set in `astro.config.mjs` — needs the final domain.
- Phone (4× CPU, ~1.6 Mbps) LCP now 1.1–1.5 s on all pages; okcupid 1.8 → 1.5 s. Page heights unchanged everywhere.

**Next micro-task:** Piyush designs the new Home (`/`) in Figma; build it from his frame once it is ready (don't start before). Also: decide the domain (sets `site` → canonical + og:image).

## 2026-11-15 — Research case study v2: hierarchy + minimal colour (Figma)
- Duplicated frame 58:17 → `Case — Sleep Systems v2 (1440)` (77:2, x=4300 on `research`). Original untouched for comparison.
- **No text above headlines:** all 15 mono eyebrows ("Reframe · 08 — …") and 10 "Because → So" labels → empty 280px spacers (keeps the 280/880 grid). Phase openers (04 Explore, 07 Reframe, 12 Create, 15 Catalyse) show the phase word in the left column beside the headline. Hero meta line kept.
- **Type scale:** new `Case v2/*` styles (originals untouched): H2 48 (−2% tracking), Lead 21 Muted, H3 20, Body 17.
- **Colour:** all sections white (grey/black bands removed); every card = white + 1px `Line` stroke; ink rules → `Line`; stats and Overview cards = top hairline only; nested loop-step boxes removed. Red/blue only on the R1/R2/B1 badges. Black kept as the one emphasis per section (soft-map insight, paradigms card, chosen idea, ladder "chosen" chip).

**Next micro-task:** Piyush compares v1 vs v2 in Figma and art-directs. Then "My role", re-snapshot flows, Astro route.

## 2026-11-15 — Concept flows v2 (Figma): scenario-led UX + ORRISO visual language
- Scenarios → requirements in `Gp portfolio/Research page/concept-flows-scenarios.md` (S1–S9 + one shared timeline; every number on every screen derives from it).
- New frame `Flows v2 — Concept screens` (82:2, x=5940 on `research`); original flows 68:2 untouched. 12 screens: A1 Today · A2 Last 7 nights · A3 Body clock · A4 This evening · A5 Tonight's plan · B1 Limits · B2 Limit reached · B3 Level 1 solved · B4 Wrong answer · B5 I need it · B6 Level 4, late night (dark) · B7 Last night.
- Visual (ref = ORRISO, mood image 16/18): grey frosted panels, folder-tab group labels, muted tiles (sage #a3c4ab, steel #9dbdd6, peach #f0c6a6), dark pill buttons, one accent green #357a46 (active dock tab, success, Close on late-night). Labelled glass dock: Today · Trends · Tonight · Limits.
- UX: debt always "h m", no minus; 12 h times with nbsp before am/pm; no jargon (HRV/circadian/neural removed); every blocking screen has Close Instagram; wrong-answer state; honest "I need it" exit (15 m, max 2/night, logged as chosen); challenge type setting (maths / sentence / 60 s wait); privacy line on Limits + reflection input.
- Audit sweep passed: all screens fit, no clipped text, no stray units.

**Next micro-task:** Piyush reviews Flows v2. Decide how case-study §13 (Digital friction marked REJECTED) relates to Flow B before re-snapshotting into case study v2 (77:2).

## 2026-11-15 — Case study v2 synced to Flows v2
- Framing (my call, Piyush didn't pick): Digital friction = rejected standalone → **kept as support**, rebuilt against its critiques. §13 tag + one added line; §13 bridge updated; §13 image = B2/B4/B5/B6 strip.
- §14: lead rewritten, 6 feature notes rewritten to the new screens, A1–A3 slots = PNG exports of Flows v2 (2×). §08 stock "3 h 49 m owed". §15 manipulation reflection now says what the redesign answers and what it doesn't.
- To refresh snapshots after editing flows: export screens 83:2 / 84:2 / 85:2 into rects 77:502 / 77:504 / 77:506; strip of 87:89, 88:43, 89:2, 89:43 into 77:490.

**Next micro-task:** Piyush reviews case study v2 (77:2) + Flows v2 (82:2), fills "My role"; then build the Astro research route from 77:2.

## 2026-11-15 — Case study v3 (Quicksand layout, 3 insights)
- Studied Quicksand (Excess Baggage, HMIS, design-research index) + STBY (essay + "Co-creating with families" project). Quicksand layout from its CSS: 12-col grid, 60px margins, H1 50px spanning 9 cols, cover image cols 8–12, 3-col details row + 1px black rule, 26px lede + rule, body column cols 3–10 (18px) with bold inline subheads, full-bleed images/70vh carousel, 2px rule + "Resources".
- Title (Piyush's call): direct, "Mapping the sleep debt college students carry, our own included" — on v2 and v3.
- v3 frame `Case — Sleep Systems v3 (Quicksand layout)` (99:2, x=−1640). Structure: lede · opening · Where we began · How we did it (5 maps) · map carousel · What we found (3 insights: invisible stock / tired willpower loops / reasonable actors, failing system) · From insight to intervention · The concept · Challenges and learnings · Sources. ~1,500 words; reuses v2 copy + images.
- Cut from v3 (still in v2): WHO/cocaine, iRISA/DBS detail, binaural 73%/97%, 40–55% deaths, 11th/61% stats. Fixed: 7.1 h is *within* 7–9 h, not below (v2 stat card still says "below").

**Next micro-task:** Piyush reviews v3 vs v2; fill "My role"; decide whether v3 replaces v2 as the Astro source.

## 2026-11-15 — Fact check + suggestions frame
- Fact check in `Research page/fact-check-and-research-plan.md`. Key: Oura has had Sleep Debt since Dec 2025 (course ran Feb–Mar 2026) → concept novelty = explaining + acting on debt, not showing it. "Global Sleep Atlas"/7.1 h/11th untraceable → Fitbit 2019 + LocalCircles 2024. v2-only issues: WHO "cocaine" (= gaming disorder, AFP framing), 40–55% deaths (= Keeney 2008, US), binaural (n=19).
- Figma frame `v3 — Suggested edits` (102:2, x=9700): 11 edit cards (Fix/Qualify/Add, now → suggested → why) + desk/primary research upgrades + portfolio moves. v3 untouched.

**Next micro-task:** Piyush reviews 102:2 and integrates into v3; reads Uleman et al. 2026 to write the agree/differ line.

## 2026-11-15 — Interactive causal loop map (planned, not built)
- Reference: Uleman et al. 2026 figures in `Research page/sleep cycle system thinking/` (Fig2 full CLD, Fig3 % of loops per variable, Fig6 loop small-multiples).
- Plan: vanilla SVG + TS in Astro; data file `src/content/sleep-map.ts` (variables w/ domain + x/y, links w/ polarity + source, loops w/ hedged captions). Views: guided loop walk, explore (hover/click, show source), leverage toggle, computed loop-participation ranking (Fig3-style), loop cards (Fig6-style).
- Keep in mind (Piyush liked it): LOOPY-style "nudge a variable, watch it spread" mode, direction only (more/less), no fake numbers. Later round.
- Next micro-task: extract variables + links from v3 causal loop map (Figma 99:2) into the data file for Piyush to check.
- Decisions 2026-11-15: no Uleman figures in the case study (cite only); no Oura Dec-2025 mention — concepts framed as hypotheses to test. Frame 102:2 Oura cards need rewording to match.
- Source maps: `Research page/sleep cycle system thinking/systme thinkng/` — jury ppt.pdf (46 slides; maps on 6–11, 16–18) + images/ (7 photos: spray, affinity, 2 soft maps, actor, boxed system map, final CLD).
- 2026-11-15: applied Piyush's kept cards from 102:2 to v3 (99:2): opening stat (Fitbit/LocalCircles), lede, "Chosen", insight 1 debt repayment, insight 2 blue light, insight 3 social jetlag sentence, sources (Uleman full title, Fitbit, LocalCircles 105:2, Roenneberg 105:3, Wittmann 105:4, podcasts relabelled). Skipped: My role (his to write), Oura cards (he deleted), "Oura (2025)" source. Open: insight 1 still says "Even Oura … no debt figure"; Sas/Berman lack year/title.
- 2026-11-17: interactive map draft 1 — `src/content/sleep-map.ts` (slide 11 CLD transcribed as drawn: 8 variables, 18 links, 7 flagged `unsure`) + `src/pages/research-map.astro` (/research-map: SVG, hover focus, click panel). Next micro-task: Piyush/team confirm the 7 unsure links + what red/green/✗ mean → then compute loops (R/B) and build guided mode.
- 2026-11-17: built /sleep-debt (src/pages/sleep-debt.astro + src/content/sleep.ts, images in src/assets/sleep/, photos rotated upright) from Figma v3 99:2. Map moved to src/components/research/SleepMap.astro (used by /sleep-debt and /research-map). UX interactions: reading progress bar, section rail with scroll-spy (desktop ≥1100, hides over wide figures), map carousel (snap, buttons, arrow keys, counter), lightbox with zoom-to-point (<dialog>, data-lenis-prevent), CLD tabs Explore/Original. Headless check: no errors, no horizontal overflow at 1440/390.
- 2026-11-17: cover photo rotated upright; screens now plain exports of Flows v2 frames (A1–A3, B2/B4/B5/B6), cropped to the 393×852 screen with rounded corners — no mockup backdrop. flow-b strip removed.
- 2026-11-17: FlowPlayer (src/components/research/FlowPlayer.astro): auto-playing walkthrough under each screen row on /sleep-debt — phone steps through screens (4.2 s each), green tap marker on the real control, step list with time/title/text (click to jump, pauses), Play/Pause + segment progress, plays only ≥50% in view, holds on hover/focus, no autoplay under reduced motion. Steps in src/content/sleep.ts (flowA 5, flowB 7). Screen crops use Figma render-bounds offsets (A1/B1 x=0, A5/B7 x=120, rest 120 of 1026).
- 2026-11-17: FlowPlayer now prototype-style: a finger dot glides to the control (38% of step), presses with a ripple (74%), next screen pushes in (slide + dim, iOS-like curve). Manual jumps cut without animation and park the dot on the control. Reduced motion: no autoplay, no movement.
- 2026-11-17: Figma A2 (84:2) got a 'Body clock · Last night 55 m late ›' link row (115:2, Spacer 84:104 hidden) so A2→A3 has a real tap; walkthrough step 2 taps it.
- 2026-11-17: Figma v4 frame 120:15 'Case — Sleep Systems v4 (coded layout)' (x −13895): native rebuild of /sleep-debt — 800 px text column, 1000 px images, carousel at 1/4 with peek, CLD redrawn as editable vectors (same data/geometry as SleepMap), screens are cloned Flows v2 frames rescaled, walkthroughs shown at step 1 with finger + ripple, section rail + progress bar as absolute annotations. Cover uses Piyush's 'image 19' (119:22). Site nav included; shared footer not.
- 2026-11-17: v4 restructured to summary-first: In short (lede + 3 one-line insights + rule) → Context (India stats + 'why it matters' health paragraph, sources NOT yet verified/added) → Problem → How we did it… Rail labels updated (9). Piyush's lede says 'Over two weeks' (actual: 8 weekly classes, Feb–Mar) — flagged.
- 2026-11-17: Figma 137:2 'v4 — Formal version (reference, Uleman et al. register)' left of v4 (x −15575): formal abstract/background/methods/results/design response/limitations/conclusions + 'lines worth borrowing' table; ⚠ marks unverified claims. No auto-layout. Source: Research page/formal-version-reference.md.
- 2026-11-17: formal frame 137:2 rebuilt with jury-deck data only (sections 1–7 + ⚠ fix list for 7 deck claims that failed fact check). md source updated.
- 2026-11-17: v4 top now: In short (Summary, Quicksand-style wording in 'we', 21px + 3 one-line insights) → Research questions (replaces Context+Problem; 2 paras) → How we did it. Rail updated. Old Context/Problem text removed from v4 (still in v3 / formal md).
- 2026-11-17: v4 'How we did it' → 'Method' (+ rail). Added Meadows block: intro + 5 tools (stocks & flows, feedback loops, delays, bounded rationality, leverage points w/ Murphy & Jones); map intro now 'Through that lens…'; outro trimmed.
- 2026-11-17: v4 Method shortened to a 5-item list (Lens: Meadows; Systems maps; Primary research; Secondary research; Evaluating ideas: Sas, Berman, Murphy & Jones) + generalisability note.
- 2026-11-17: v4 Method rewritten as two Quicksand-style paragraphs (lens + research + rationale; synthesis via 5 maps; evaluation criteria + leverage ladder; generalisability).
- 2026-11-17: v4 What we found: Oura sentence removed, intro links to RQs, insight 2 claim softened, Enablers paragraph added after insight 3, CLD caption repaired. SemiBold key phrases in Summary, In short insights, Research questions, Method, insights 1–3, Enablers.
- 2026-11-17: v4 got two charts from old '07 Reframe' (58:24): 155:2 'Who acts on the advice' (13 tips all in student lane; after Enablers) and 156:2 'How the problem was reframed' (4 statements as rising step bars on Meadows ladder; in intervention section). Intervention para 1 merged with 07 text.
- 2026-11-17: v4 chart 157:2 'When the cost arrives' after insight 1: 5 delays from deck slide 18 as arrows on a Tonight→Months-to-years timeline (bands indicative, order from slide).
- 2026-11-17: dataviz pass: frames split so charts sit in free space ('… (after delays chart)', '… (after reframe chart)'); reframe chart 156:2 rebuilt as ordinal ladder dot plot (Event, #12…#1; numbered markers 1–4 linked to statement columns) instead of height-encoded bars; 'who acts' empty lanes solid hairline (no dashed rules).
- 2026-11-17: v4 charts restyled to Piyush's orbit reference (147:68): off-white panel #F3F3EF, 1px hairlines #C8C8C3, 10px tracked uppercase eyebrows (Google Sans Flex Medium), Instrument Serif labels/titles, ink-only data marks. 155:2 now an orbit diagram (student/peers&hostel/institution/platform; 13 dots in orbit 1) + tip list; 156:2 reframe = serif statement columns + Meadows ladder; 157:2 delays = serif cause rows on timeline panel. NOTE: Instrument Serif is new to the site — would need self-hosting (OFL) if used in code.
- 2026-11-17: fonts back to Google Sans Flex in charts. Loop map in v4 redrawn LOOPY-style (167:2): circle nodes, goal filled, stock double ring, curved links with signs; palette validated (red/green CVD ΔE 6.3 FAIL-ish → red #c2413b / blue #2b6cb0 ΔE 18 PASS; grey neutral). Caption updated. Actor map → concentric orbit diagram (Micro/Meso/Macro bands, deck slide 9 + photo actors), photo hidden as original. TODO: code SleepMap to same palette/style; Process section (tangle→clusters); body chart after health sources verified.
- 2026-11-17: v4 Process section added after Method (H2 + intro + chart 168:4: 5 stages 32→5→5→8→5 with mini visuals: tangle, 5 family circles, 5 stock boxes, 8-variable loop, 5 leverage ladder) before map carousel. Rail (now auto-layout, Piyush re-added) has Process after Method.
- 2026-11-17: delays chart 157:2 rebuilt as RIPPLE: one late night at centre, rings Tonight/Next day/Days/Weeks/Months-to-years, 11 delayed effects (deck slide 18 + soft map + digital loop) with kind·cause sublabels, panel-coloured label backing, ⚠ on dopamine claim. No label overlaps (checked).
- 2026-11-17: delays chart 157:2 back to minimal linear form (no panel/bands): 11 rows cause → arrow → effect on Tonight…Months-to-years labels, one hairline. Ripple discarded.
- 2026-11-17: delay chart fact-checked: caffeine→blood-sugar crash replaced by shorter sleep (Drake 2013); deep sleep→brain fog moved to next day; 'memory loss' → 'weaker memory' (next day) + new 'lower grades' (Okano 2019); irregular sleep→body clock later (Phillips 2017); dopamine row cut (unsupported). 10 rows; sources 15–19 added to v4 Sources (Chang 2015, Drake 2013, Phillips 2017, Okano 2019, Cappuccio 2010).
- 2026-11-18: insight 3 rewritten first-person (actor map → bounded rationality → social jetlag explained before naming); body-clock phrase clarified. Chart 181:2 'When we naturally sleep, by age' (minimal; shape after Roenneberg 2004, college band 18–22, peak ~20) inserted after insight 3; Enablers now a top-level text below it.
- 2026-11-18: insight 3 reframed to power vs blame: title 'The actors with the most power over students’ sleep are the ones nobody blames' (also In short), new paragraph (outer rings set rules incl. platform engagement design; blame lands on student; social jetlag; beliefs keep blame in place; new question 'who shapes this choice, and who is held responsible for it?'). Bounded rationality dropped here.
- 2026-11-18: 'What is a good solution?' (183:100) rebuilt as stop-point: intro (Sas, Berman), 6 criteria pill tags, 3-column verdict board (Rejected 3 struck-through/muted, Kept 2, Chosen 1 solid ink card), leverage-gap strip on Meadows ladder (#3–#2 maps vs #6 concept, dashed 'the gap'), closing para. +497px.
- 2026-11-18: The concept rewritten: intro (two flows as hypotheses) + Flow A 'sleep-debt view' What it is / What it does / Why (insight 1, social jetlag) in 121:114; Flow B 'Friction for late-night apps' block added before Flow B screens (insight 2 + 3). Oura 'we added the stock' sentence removed. Concept details bullets (122:361) now overlap — consider trimming.
- 2026-11-18: Flow A 'Why' now pairs body-clock clash with actions (plan tonight, morning light, steadier wake times; no blame). Learnings 'What I’d do next' + test whether naming the class clash relieves guilt or adds stress, and whether anonymised class-level data could argue for later starts.
- 2026-11-18: Concept details (inside Walkthrough A › Player) trimmed to first two bullets; walkthrough frame refit (content no longer clipped).
- 2026-11-18: Process stage 3 now mini stock-and-flow glyphs (inflow arrow → tank with level → outflow) per stock + key 'in → builds up → out'; stage label typos fixed (03/04/05).
- 2026-11-18: Process stage 3 = single stock-and-flow symbol with +/−; stage 5 = text-free mini system map (11 nodes, 18 hairline links, 5 leverage points as ringed black dots).
- 2026-11-18: Process chart realigned: 5 equal columns (180.8 + 24 gap), visuals top-aligned & centred, labels Medium 16 sentence case at y176, descriptions muted at y206 (no clipping), stock arrows one-way, no panel fill. 207px shorter.
- 2026-11-18: source citations removed from chart captions (delays 171:50, body clock 182:20); all refs live only in Sources list (1–19).
- 2026-11-18: reframe chart 156:2 rebuilt minimal: numbered statements row (muted numbers), single hairline axis Event·12…1 (no #), numbered dots + one arrow, used-level names, weaker/stronger, one caption. 142px shorter.
- 2026-11-18: /sleep-debt rebuilt from Figma v4 (120:15). New content file (bold via **…**), new SVG components in src/components/research/: ProcessChart, DelayChart, BodyClockChart, ActorOrbits, ReframeChart, VerdictBoard; SleepMap restyled (circles, red #c2413b / blue #2b6cb0 / grey, signs beside arrowheads, panel #f3f3ef; positions synced). Cover = cover-illustration.webp (Piyush's image 19 — vintage illustration, rights unchecked). Spacing tokens: --s-section clamp(72,10vw,128), --s-figure clamp(48,6vw,88), --s-head 16; text 800 / wide 1000; last .fig in a section has no bottom margin (no double gaps). Lightbox class renamed to dialog.lightbox (clashed with VerdictBoard .lb). "Two weeks" everywhere per Piyush. Headless: no errors, no x-overflow 1440/390.

### NEXT (start here after context clear) — 2026-11-18
- Live locally: http://localhost:4321/sleep-debt (dev server: `npx astro dev --background`). Not deployed.
- Open decisions for Piyush: (1) cover image rights (vintage illustration, "image 19"); (2) Figma rail labels still "What we foundd"/"Insights" (site uses "What we found"/"Intervention"); (3) Figma leverage-gap strip still has "#" (site doesn't); (4) Summary "depression" claim has no verified source; (5) 8 unclear loop-map arrows (red/green meaning, ✗, signs) still unanswered → then guided loop mode + LOOPY-style "nudge" mode; (6) "My role" line.
- Next micro-task: answer the 8 arrow questions so the loop map's dashed "?" links can be resolved.

## 2026-11-18 — Home (`/`) v1 from Figma 14:74
- `src/pages/index.astro` replaces the Astro starter. Uses CaseLayout (shared Nav/Footer, Satoshi). Sections: small intro line (x=224 col) → huge hero (clamp to ~128px) → **Selected Work** (#work, 2×2 cards: OkCupid, SukhiSoul, CRD, Surabhi; fills the frame's empty gap) → Research panel (→ /sleep-debt, sleep cover) → Lab panel (→ piyush-lab.vercel.app, grey placeholder) → About card (click: grey ghost grows to full screen 550ms, then /about; skipped under reduced motion / modifier-click).
- Nav "Work" now → `/#work` (was dead `/#okcpid01`).
- Figma nav ("Piyush bhayekar · Work Research Lab About") differs from shared Nav (logo · Work Lab. About Contact) — kept shared Nav; open decision.
- Headless: no errors, no x-overflow at 1440/390; page height 5380 (Figma 5377).
- **Next micro-task:** Piyush checks http://localhost:4321/ and decides: (1) nav — Figma version or shared one; (2) card thumbnails per case study; (3) content for the Lab panel and About card.
- Footer + shared Nav hidden on Home (`CaseLayout` props `footer={false}` `nav={false}`, both default true). New `src/components/HomeNav.astro` = Figma nav (name left; Work /#work · Research /#research · Lab · About).
- Spacing system: `src/styles/home.css` tokens — 8px scale `--space-1…6` (in components), fluid `--space-head` / `--space-block` / `--space-section` (page rhythm, hits Figma at 1440), `--gutter` 15.5vw→24px phone, `--edge`, `--col-text`, `--radius`. Home + HomeNav use only tokens for spacing.
- Hero shrink-on-scroll: small reference line removed. `h1.hero` is sticky; JS sets `--p` 0→1 (smoothstep) over `SHRINK_VH` (=1 viewport) of scroll; CSS lerps font-size (~128px→16px), width (full→382 col), left (edge→gutter), line-height, tracking — text rewraps live. Intro height = padTop + distance + small hero height, so it unpins exactly at the end (no dead scroll). Reduced motion: stays big, no pin. Measured: 1440 → ends at x=223 w=382 16px; 390 → 16px w=342; no errors/overflow.
- About = scroll-grow (Piyush's annotation "expand and go to about page"; he chose auto-navigate): `.about-track` (100svh + `GROW_VH` viewport) is the last thing on Home; sticky `.about-stage` holds the card, which lerps from 570×309 @ x=29.3vw (phone: gutter), vertically centred, to full stage; radius → 0; grey fades to `--bg` in last third; label fades early. Prefetch /about at 40%, `location.href` at `GO_AT` 0.995. Back button (bfcache) restores at 70% so it doesn't re-fire. Click still goes straight to /about. Reduced motion: static card, no pin. Gotcha: `%` inside a `height` calc = stage height → `--w0` uses `vw`.
- About flowers: `FLOWER_MODE` → `"stamp"` (known-good). "grow" v4 was never fixed (last edited 2026-10-31; transcript confirms it ended broken) — flower-grow.ts untouched, flip the toggle back once the brush-flush fix lands.
- Sweep (headless, 1440 + 390): /, /about, /okcupid, /sukhisoul, /crd, /branding, /sleep-debt, /research-map, 404 — all load, no JS errors, no x-overflow. Only "broken" image = sleep-debt lightbox `<img>` with empty src until opened (expected).

## 2026-11-18 — About: Evening Badminton sketch embed
- `public/sketches/evening-badminton/` = self-hosted copy of the p5.brush watercolor sketch (source: `W:\Creative\p5 brush\evening-badminton\`, also live at cygnusx-09.github.io/evening-badminton). Libs local, no CDN: p5 2.2.3 (from node_modules) + p5.brush 2.0.1-beta (from `W:\Creative\p5 brush\p5.brush-repo\dist`). Embed mode (`EMBED` = inside an iframe) hides the key-hint once painted; reduced motion holds one still frame.
- `about.astro`: `<section class="sketch">` after `</main>` (below the first 100svh screen) holds an iframe, max-width 800, aspect 7/5, centred, paper bg #fbf8f1. src is set by an IntersectionObserver (rootMargin 300px) — on a 900px screen that fires at load, since the frame starts at y≈948.
- Headless (dev :4321, 1440 + 390): no errors, no x-overflow, zero external requests, paints 24 frames in ~6s (GPU). Not deployed.
- If the source sketch changes, re-copy it and re-apply the 4 edits (two script srcs, `EMBED` const, hint-hide/reduced-motion lines after the ready status).
- **Next micro-task:** Piyush checks http://localhost:4321/about — alignment (centred vs left with bio), and whether the sketch should wait for an actual scroll instead of loading with the page.

## 2026-11-18 (later) — Home v2 from updated Figma 14:74
- Frame changed to a centred layout. Home now uses `Base` directly (not CaseLayout → no Satoshi/case.css; Lenis imported in-page). Fonts: Google Sans Flex (nav Medium 16, hero) + **Geist Variable** (labels; self-hosted `public/fonts/Geist-Variable.woff2` from the `geist` pkg, OFL; `@font-face "Geist"` in global.css). Preloads GoogleSansFlex + Geist.
- Hero: SemiBold 127/1.08/−0.02em, 987 wide, centred, starts 193px lower (`--drop` 13.4vw) → Medium 21/1.2, 482 wide, centred (Figma 198:115 = end state). `SHRINK_VH` 1.2. `text-wrap: balance`.
- Labels Geist SemiBold 21; panels 966×230 no radius; HomeNav got its own `.wipe` hover (case.css not loaded) + 20px gaps.
- About zoom v2: card centred (570×309, r12), "About me" Geist Regular 21 centred 69px above (fades out). The card is a **live 1:1 iframe of /about** (lazy, no pointer events) in a full-viewport layer, shrunk with `transform: translateY() scale()` and cropped with `clip-path: inset(… round r)`, crop anchored to the page TOP (middle of /about is empty → blank card on phones). Hairline + soft drop-shadow on the card (fade out). At p=1 the layer IS the /about viewport → `location.href`; both pages opt into `@view-transition { navigation: auto }` so the swap crossfades identical frames. `ZOOM_VH` 1.2, `GO_AT` 0.995, `RADIUS` 12.
- Verified headless 1440 + 390: hero geometry matches Figma (x227 w986 127px → w485 21px), card centred, scroll to end lands on /about, no errors/overflow.
- Old version backed up only in scratch (`%TEMP%/index.v1.astro`). CaseLayout `nav`/`footer` props stay (unused by Home now).
- **Next micro-task:** Piyush checks the About zoom feel in Chrome (tune `ZOOM_VH`), then thumbnails per case study + Lab panel content.

## 2026-11-18 (later) — About: badminton blend + flowers first-screen only
- Badminton embed copy (`public/sketches/evening-badminton/index.html`, NOT the source in W:\Creative): `PAL.paper` #fbf8f1 → #ffffff, page bg white, `overflow: hidden` + `canvas {display:block}` (no scrollbar), BG fallback colour white. Re-apply these if the sketch is re-copied (adds to the 4 edits above).
- `about.astro` iframe: `scrolling="no"`, bg `var(--bg)`, edges feathered with two intersecting linear-gradient masks (`--feather` 9%) so the painting dissolves into the page.
- Flowers limited to the first screen (Piyush: page felt heavy): `FLOWER_ZONE_VH` = 1 — pointer below it plants nothing and doesn't boot p5; canvas fades out (`.gone`) past half a screen. `flower.ts` got an optional `allow(e)` param (default always → stamp behaviour unchanged elsewhere). To turn flowers fully off: set `FLOWER_ZONE_VH = 0`.
- Verified headless: below-zone pointer → no flower canvas; top → flowers bloom; sketch frame scrollHeight = clientHeight (571), white bg, no errors.
- 2026-11-20: Home hero moved up — `--drop` 13.4vw → 4vw in index.astro (big hero text now starts ~226px from top @1440, was ~360). Shrink-on-scroll unaffected.
- 2026-11-20: HomeNav is now the site nav on every CaseLayout page (okcupid, sukhisoul, crd, branding, sleep-debt). `USE_OLD_NAV` in CaseLayout flips back to the Framer logo nav (components/case/Nav.astro, kept). HomeNav carries its own fallbacks (gutter 15.5vw / 24px phone, Google Sans Flex) so it matches Home without home.css. sukhisoul's nav sits 10px lower (its Framer stackGap padding).
- 2026-11-20: About — clock removed (portrait stays bottom-right); badminton sketch pushed down by `--sketch-gap` 50svh (now ~1350px from top @1440; loads only on scroll).
- 2026-11-20: About now has the site nav (HomeNav) on top; .page min-height = 100svh − 67px so the first screen still ends at the fold. Open: the old 'Piyush Bhayekar />Home' heading now duplicates the nav name, and About content (x≈50) doesn't line up with the nav's 223px gutter.
- 2026-11-20: About's visible 'Piyush Bhayekar />Home' heading removed (nav carries name + home link); sr-only h1 'About Piyush Bhayekar' kept for screen readers; Geist Mono preload dropped (unused now).
- 2026-11-20: /sleep-debt — beige #f3f3ef panels removed from all diagrams (ActorOrbits .panel fill none; SleepMap svg background + 12px radius dropped). Scan: no beige left, no errors. Figma frame 120:15 still shows the panels.
- 2026-11-20: /sleep-debt section rail moved left — `--rail-offset` 220 → 340px left of the text column (2032 wide: rail x 396 → 276; 1440: clamps to the 60px page pad).
- 2026-11-20: rail further left (`--rail-offset` 460px; 2032 wide → x≈156) and section names spaced 18px apart (was 10).
- 2026-11-20: New-style diagram draft (extruded-print look: oblique boxes + side faces, SVG grain filter, black wires with dot joints, mono labels, from Piyush's reference). `src/components/research/SignalGate.astro` = Flow A: 6 signals (ring/band sleep, body clock 12:30–8:30, caffeine, heart rate, 1 h 40 m screens, 9 am class / 7:30 alarm) → gate (sleep-debt view) → 3 cards (3 h 49 m owed · 55 m past window / alarm 1 h short · lights out 12:30 → 7 h not 6). All numbers from sleep.ts. Review page `/diagram-review` (unlinked; phone = sideways scroll, min-width 760). NOT on /sleep-debt.
- **Next micro-task:** Piyush reviews /diagram-review — keep/kill the style, then pick which other diagram (2 loops, actor orbits, leverage ladder) gets it next.

## 2026-12-14 — status check (no code changes since 2026-11-20)
- Between 11-23 and 12-14 the work moved to the **Polimi PDF portfolio**, designed in Figma (file `MPYqYQENRBHMmotJcWXIOi`, page *Polimi portfolio*; notes in `W:\masters\SESSIONS.md` + `CLAUDE.md`). That's a separate deliverable from this site. Sleep / OkCupid / Tangaliya copy may have been sharpened there: re-sync the site's case-study text from it before deploying.
- Site still local only, not deployed. Dev server: `npx astro dev --background` → http://localhost:4321.

## 2026-12-16 — Home matched to the updated Figma 14:74 + liquid glass nav
- Nav (`HomeNav.astro`, every page except 404) = pinned glass bar of icons. A dark glass pill (icon + word) always rests on the current page (on Home it follows `data-nav-section`), travels to what you hover/Tab to, then returns. Dot = current page while the pill is away. Name shows left (above the bar on phones) except on Home, and leaves once you scroll.
- Feel: `src/scripts/nav-pill.ts` (`TRAVEL`, `OPEN`, `LEAN`, `STRETCH`). The pill fits its own word with the same padding every time (`--inset-word` 20, `--inset-icon` 18: 2px less on the icon side looks even; bar 56, icon space 56). The bar changes width because of that; `pick()` stops the hover flipping between icons.
- Icons: `src/components/nav-icons.ts` = his pick W9 R6 L10 A13 (folder open, microscope, terminal, scan face; Lucide). `ICON_SET = "A"` → the set before. All candidates: `../nav-icon-list.html`. `runeicons-astro` is installed but not imported.
- Glass: `src/scripts/nav-glass.tsx` (`GLASS`, his final numbers, set by slider). Sliders on localhost only: `glass-panel.ts`; he copies the numbers, they go into `GLASS`, loaded at idle, ~108 KB gzip. `GLASS = false` in HomeNav.astro → flat version. Kit files in `src/components/liquid-glass/` stay verbatim. Skill: `.claude/skills/liquid-glass`.
- Icons stay black everywhere, also over dark photos: tried white-over-dark, he chose black. Kept in `../versions/home-before-pill-nav-2026-12-16/nav-ink.ts`.
- Home's bar fades while the About card grows (/about has its own).
- Hero 120px, width tied to type size → Figma's 5 lines at every desktop width; starts at 264, pins at 185. "Selected work" left edge fixed (`.label` was undoing `.col`'s margin).
- Old files: `../versions/home-before-pill-nav-2026-12-16/` (home.css not included: only `--home-nav-h` was added).
- Earlier nav versions in the same folder: original, and `HomeNav.glass-not-pinned.astro` (Figma text pill).
- Figma copy of Home (2026-12-16): https://www.figma.com/design/MPYqYQENRBHMmotJcWXIOi/Portfolio?node-id=381-124, page "Home – live site (16 Dec)". He edits there → bring changes back here.
- **Open:** `glass-panel.ts` can go once he is done tuning. Try the pill feel at real speed and on a real phone. Color Reveal headline still waits for his final page.

## 2026-12-16 (later) — Home rebuilt from his Figma edit 383:218 + Contact box
- Source: https://www.figma.com/design/MPYqYQENRBHMmotJcWXIOi/Portfolio?node-id=383-218 (page "1"). Built with fixes he OK'd: one left edge (`--gutter`, x=290 @1440), big 16:10 projects one a row, same card in Research (Sleep debt + Khadi Wool), spelling. Bio wording is his.
- Shrinking headline gone. Version before: `../versions/home-before-intro-2026-12-16/`.
- 2026-12-17: signature removed again, bar moved to the left edge, Contact stays right (icon only under 520px, one row). `nav-pill.ts` `holds()` assumes a left-hung bar. Before: `../versions/nav-centred-with-signature-2026-12-17/`.
- Contact (`NavContact.astro`, `nav-contact.ts`): glass pill → box with email + copy, Instagram, Are.na, GitHub. Opens 180ms from the pill, closes 130ms, no motion from the keyboard. Phones: signature and Contact sit over the bar and scroll off; the bar stays.
- `/crd` now lights Research in the nav, not Work.
- **Open:** Lab panel still a grey placeholder; LinkedIn and CV not in Contact (no LinkedIn link in the project). Real-phone check.

## 2026-12-16 (late) — Color Reveal on the Home intro
- `src/scripts/color-reveal/`: `reveal.ts` (timing, hover), `look.ts` (colours, Soft boxes blur 9), `paint.ts` (shader), `letters.ts` + `scheme.ts` from `../watercolor-voice/src/`. Plain TS, all four intro lines (`data-reveal`); the mouse repaints any of them (`data-reveal="hover"`; leave the value out to keep a line still).
- Nav pill is now clear glass with black text (his pick B, 2026-12-17; options in `../nav-pill-options.png`). Its look = the `pill…` numbers of `GLASS` in nav-glass.tsx, with their own sliders on localhost; preset "Black" = the one before.
- Contact shows the same pill on hover, keyboard focus and while its box is open (`[data-contact-pill]`, same numbers and sliders).
- Contact's envelope opens on hover and while the box is open and a letter springs out (`MAIL_OPENS` in NavContact.astro; `--mail`, `--mail-letter`, `--mail-spring`). Flap only: `../versions/contact-envelope-flap-only-2026-12-17/`.
- Project cards 90% wide, centred, edges blur and melt into the page (`SoftImage.astro`; `--card-size`, `--edge-fade`, `--edge-blur` in home.css). Before: `../versions/home-before-soft-cards-2026-12-17/`.
- Home = his Kite redesign (2026-12-17): centred nav + intro sentence, "Selected work" in the left margin, projects/Lab/Research on a 1200 column (home.css --column-*), Lab before Research, About off Home (footer next). Project index on the right (12 lines, odometer name; constants in index.astro script). Back/Home pill on case pages (HomeNav.astro). Tablet/phone keep the old card shapes. Backup: ../versions/home-before-kite-redesign-2026-12-17/.
- Card edges = his slider numbers (2026-12-17): fade 44px (scales down below 1440), blur 11px, band 1.3 (`home.css`). Sliders: "Card edges" in `glass-panel.ts`, localhost only.
- Widths (2026-12-17): page column stops at `--page-max: 1200px` (HomeNav.astro; margins grow past ~2000px wide). Case-study running text stops at `--text-max: 720px` (case.css; OkCupid % rules use min(%, it); Sleep Debt --text was 800). Before: `../versions/before-max-width-2026-12-17/`.
- Nav has one left edge on every page: `--gutter` now lives in `HomeNav.astro` (it was only in home.css, case studies used a wrong fallback). Only Home still starts lower (y 55, his Figma) until you scroll. Before: `../versions/nav-position-before-2026-12-17/`.
- Home icon first in the nav on every page except Home (2026-12-17; the logo was the only way back). Five icons sit closer on phones (`.home-nav:not(.home)` in `HomeNav.astro`). Without it: `../versions/nav-without-home-2026-12-17/`.
- Nav icons move when reached by mouse, Tab or tap: folder shuts then opens with a doc inside and returns to its start, once per hover (he disliked the page sticking out of the top; `SHUT`, `OPEN_FOR`), microscope focusing, Lab cursor line rippling like a signal (his pick E from `../lab-animation-options.html`, `nav-wave.ts`; the kick F is in `../versions/nav-lab-kick-2026-12-17/`), face playing peekaboo in its frame (his pick E from `../face-animation-options.html`; the scan D: `../versions/nav-face-scan-2026-12-17/`, the first blink: `../versions/nav-face-focus-blink-2026-12-17/`) (`nav-icons.css`, parts in `nav-icons.ts`, switch `ICONS_MOVE` in `nav-pill.ts`). Still icons: `../versions/nav-before-icon-motion-2026-12-17/`.
- Plays every time Home opens, as soon as the intro is on screen (he missed it with the old once-per-visit rule). Not with reduced motion. Off: `COLOR_REVEAL = false` in index.astro. Before it: `../versions/home-before-color-reveal-2026-12-16/index.astro`.
- **Open:** speed and colours by his eye; real-phone check.

## 2026-12-17 (night) — Piyush pill, one travelling pill for the whole row
- Nav row is now [Back] [Piyush] [bar: 4 icons] [Contact], each its own glass pill, gaps equal (0 desktop, 6px ≤619). Piyush = home on every page, word always shown, Lucide sparkle (twinkles on hover). Back only on case studies and only when you came from this site; hidden ≤619 (phones have their own back).
- One pill travels across all of them under the cursor (`nav-pill.ts`): each glass body shows its slice of it; rests on the current page, or on Contact while its box is open. Before: `../versions/nav-before-piyush-link-2026-12-17/` (nav-pill.ts, NavContact.astro, HomeNav.astro…).
- Phones ≤419: bar words stay shut, pill is a circle; ≤359 Piyush shows its word only.
- Icon options for the Piyush pill: `../piyush-icon-options.html` (A–L), waiting on his letter.

## 2026-12-17 (night, later) — one project a screen, snap
- "Selected work" on one line. First project now peeks in the lower third on load (`--space-work` 40–80px; was up to 522).
- Work pictures 2:1 at `--work-h` (64svh, max 680) on ≥810px, capped by the side margins; phones keep full width × 64svh.
- Projects a screen apart (`--work-slot`, `--work-meta`); direction-aware snap in index.astro (`SNAP`, `SNAP_NUDGE` 0.03, `SNAP_TIME`): a small nudge glides to the next, you can always scroll out of the list. Before: `../versions/home-before-snap-2026-12-17/`.
- Snap made magnetic: fires as the scroll slows (`SNAP_SLOW`), nudge 1.2% (`SNAP_NUDGE`), glide 0.6s with input held, `SNAP_REST` after. "Selected work" starts at `--work-start: 70svh` (his red line). v1 snap: `../versions/home-before-snap-2026-12-17/index.after-snap-v1.astro`.
- Snap v3: you scroll 25% (`SNAP_NUDGE`) then it glides the rest; less → eases back once you stop; glide time = `SNAP_TIME` 0.8 + `SNAP_TIME_PER_SCREEN` 0.5/screen; scroll `SCROLL_CALM` 0.08. He found v2 "very snappy" (the 900px trip from an 11px nudge). Bottom mist `.mist` with "Bottom mist" sliders (localhost). On the hero the nav pill rests on Piyush (intro is `data-nav-section="piyush"`).
- Work pictures wider, same height: `--work-wide` 2.5 (was 2:1), side margin `--work-side` (64 at 1440, was 120). 1440 → 1312×576 (was 1152).
- Then: snap turned OFF (`SNAP = false`, he didn't like it); scroll faster: `SCROLL_CATCH` 0.13, `SCROLL_SPEED` 1.3. Mist is a 6-layer progressive blur (max `--mist-blur` 12px) + eased white fade.

## 2026-12-18 — Back folds like the bar's icons
- Back is a 56px circle with the arrow; when the pill reaches it (hover or Tab) "Back" opens on the same spring as the bar's words (`OPEN` in nav-pill.ts). Toggle `BACK_FOLDS` in HomeNav.astro. Before: `../versions/back-before-fold-2026-12-18/`.

