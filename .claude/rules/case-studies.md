---
paths:
  - "src/pages/{branding,sukhisoul,crd,okcupid,morii}.astro"
  - "src/content/{branding,sukhisoul,crd,okcupid,morii}.ts"
  - "src/layouts/*.astro"
  - "src/components/case/**"
  - "src/styles/case.css"
  - "scripts/verify/**"
---

# Case studies (`/branding`, `/sukhisoul`, `/crd`, `/okcupid`, `/morii`)
- `/morii` is **not** a Framer port: built from Figma `4r4C06bpAapQb5qX3mkIUw` frame 830:31 (Google Sans Flex only, single 668px column, tokens on `.mo`). The Framer rules below don't apply to it.
- `/morii` motion uses **GSAP** (pinned 3.15.1; only this page): load intro + photo blur sweep in `src/scripts/morii-intro.ts`, knobs at the top of morii.astro (`INTRO`, `SCROLL_SPEED`, `SCROLL_CATCH`). It marks `<main data-page-intro>` so HomeNav starts the heavy nav glass only after `page-intro-done`. Localhost tuning panels: switches in `src/scripts/dev-panels.ts` (all off).
- `CaseLayout.astro` = Base + Satoshi (`src/styles/case.css`, self-hosted, licence forbids repo redistribution — see SESSIONS.md) + `HomeNav` (the Framer-era `Nav` stays behind `USE_OLD_NAV`) + page + Lenis 1.3.27 (exact pin). The old `Footer` is off unless a page passes `footer` (a new one is being designed). `stackGap` prop reproduces Framer pages whose main stack holds nav/content/footer (sukhisoul: 10).
- **Performance rules (2026-11-14):** `Base.astro` preloads fonts via its `preloadFonts` prop (default Geist Mono; `CaseLayout` passes Satoshi Regular/Medium/Bold — keeps okcupid CLS at 0). The footer ラボ mark ships as `labo.webp` (lossless 4×, 43 KB); `labo.svg` (621 KB) is the master only, re-export with sharp if it changes. `BlurMark` images are lazy. A lazy image inside a shrink-wrapping flex column (`align-items: center`) needs an explicit width, or it jumps when it loads (okcupid affinity map). Check with page height before vs after a full scroll.
- **Share tags:** Base emits og/twitter tags from `title`/`description`; `canonical`, `og:url`, `og:image` (`ogImage` prop) appear only once `site` is set in `astro.config.mjs` (domain not decided yet).
- Copy + image imports live in `src/content/<page>.ts`; inline formatting is `Seg[]` rendered by `components/case/Rich.astro`. Shared Framer components: `Nav`, `NextProject`, `Footer`, `BlurMark` (TextBlurEffect port), `Arrow`.
- Media queries use each page's own Framer breakpoints (they differ per page). Phone values come from diffing Framer's Phone breakpoint against Desktop: in `mcp__framer__exec`, walk the Phone breakpoint node; each replica's id is `<breakpoint id><original id>`, so compare its layout/text attributes with `tree.get(originalId)`.
- **Framer → CSS rules learned:** Framer ignores `gap` on `space-between` stacks; strokes are drawn inside the box (use inset `box-shadow`, not `border`, or sizes drift); `1fr` siblings split the space left after padding (`flex: 1 1 0`); fixed-width children overflow their column rather than shrink; text in a `1fr` box breaks words mid-word (we don't copy that); a text effect wraps each word in a span, so hyphenated words don't break.
- **Framer replicas can reorder children per breakpoint** (okcupid phone does, 3×) — diff child order replica vs original, port with CSS `order`. Also check run-level `fontSize` in rich text: a breakpoint that clears a node's size can leave runs at different sizes.
- **Trailing spaces:** Framer renders a text block's trailing space as `&nbsp;` (it can force a wrap or widen a pill) — copy keeps ` ` there. Framer text is `white-space: pre-wrap; word-break: break-word` (the mid-word breaks we deliberately don't copy).
- **Auto-fit text** (Framer `fontSize: "auto-fit"`) is an SVG-viewBox scale to the box width → `container-type: inline-size` + `cqw` font-size.
- **Sticky needs `overflow: clip`, not `hidden`,** on every ancestor (`/crd`'s team column). Framer's sticky offset is `positionStickyTop`, not `top`.
- **Don't reset lists with `.main ul`** in a page's scoped `<style>`: Astro's scoping makes it outrank a list's own class (its padding silently disappears). Reset per class.
- Verify by measuring element boxes on the live Framer page vs `dist/` in a normal 900px-tall viewport (scripts in `scripts/verify/` — see its README for the usual pass; `boxdiff.cjs` diffs every text block and image in one go). Full-page captures of Framer are unreliable (vh-based layout re-flows).
- **No Framer appear/scroll effects (Piyush's decision, 2026-11-13).** Branding's ~20 slide-in/text-reveal effects are deliberately not ported; don't add them back unasked. (Live Framer's versions start images 400–600px off to the right and never fire on narrow screens, so phone images there stay blank. If this is ever revisited, trigger on an untransformed wrapper.)
- **Deliberate deviations from Framer:** never break inside a word (Framer does at tablet widths: "connec/t.", "Problem/s"); the "Project Overview" label wraps instead of clipping; sukhisoul research stats wrap under the paragraph instead of overlapping it. Everything else matches live Framer within a few px. Full list and typo fixes in SESSIONS.md.
