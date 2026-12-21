# Verify a ported page against live Framer

Headless checks used for the case-study port (2026-11-13). Run from `site/`, after `npm run build`.
Each script serves `dist/` itself — no dev server needed. Uses system Chrome and borrows `playwright-core`
from `W:\Claude -Pro\Tangaliya Hand Draw\node_modules` (path in `lib.cjs`); `verify.cjs` also needs `ffmpeg` for screenshots.

| Script | What it answers |
|---|---|
| `verify.cjs <page> <widths> [outDir]` | Page errors, failed requests, broken images, page height; optional sliced full-page screenshots of **our** build |
| `boxdiff.cjs <page> <width> [tol]` | Every text block + image, Framer vs ours, matched by text; prints only what differs by > tol px (fastest first pass) |
| `rects.cjs <page> <width> [snips.json]` | Where each text snippet sits, Framer vs ours (`SETTLE=1` for pages with appear effects) |
| `imgs.cjs <page> <width> [y0] [y1]` | Every image box, Framer vs ours (`SETTLE=1` likewise) |
| `textcheck.cjs <page>` | Every line of live Framer text exists in our build (intentional typo fixes listed in the script) |
| `backtotop.cjs <page>` | Lenis is on and "Back to top" lands on the hero (real Chrome, wheel scroll) |
| `shot.cjs framer\|local <page> <width> <docY> <out.png>` | Normal-viewport screenshot of one region, for side-by-side looks |
| `framer-breakpoint-diff.js` | Paste into `mcp__framer__exec`: every Phone/Tablet override vs Desktop |

Typical pass for a new page: `textcheck` → `rects`/`imgs` at 1440 + 810 + 390 (plus each Framer breakpoint edge) → fix → `verify` → `backtotop`.

Lessons baked in:
- Measure boxes in a normal 900px-tall viewport. **Don't trust full-page captures of Framer** — it re-lays out when the viewport grows to page height.
- Framer's text box ≠ ours when ours has padding; compare the text position, not the box.
- Framer widths that are a Framer bug (mid-word breaks, overlaps) are deliberate deviations — see SESSIONS.md.
