---
paths:
  - "src/pages/about.astro"
  - "src/scripts/flower*.ts"
  - "src/scripts/p5-slim.ts"
---

# Flower sketch (About background)
- **Booting:** `about.astro` dynamically imports the sketch on the first `pointermove`/`pointerdown` (not on load) and skips it under `prefers-reduced-motion` or Data Saver. `FLOWER_MODE` in that script picks the implementation:
  - `"baked"` (live since 2026-12-21, "too laggy") → `src/scripts/flower-baked.ts`: the deck is painted ahead of time by the same brush code (`src/scripts/flower-bake.ts`, a dev tool, run with `node scripts/bake-flowers.cjs [count] [quality]` while the dev server is up; needs the real GPU) into `public/flowers/f-NN.webp` (800px, 35 × ~48 KB) and drawn with a plain 2D canvas: no p5, no p5.brush on the page. Same CONFIG numbers as flower.ts; change them in both. Re-bake for a new set of flowers.
  - `"stamp"` → `src/scripts/flower.ts`. Faithful port of Framer's `flower/Flower_p5.tsx`: a pre-rendered deck of 35 flowers, stamped with bloom/hold/fade. This is the known-good fallback; keep it unchanged.
  - `"grow"` → `src/scripts/flower-grow.ts`. Experimental: flowers are drawn live ring by ring, and the gesture maps to form (speed → spikiness, direction → rotation, pause/tap → size). Tune with `CONFIG` and `GESTURE` at the top.
- **Pointer input:** the canvas is fixed and `pointer-events: none`. Input comes from `window` pointer listeners, not p5's handlers, so links stay clickable and touch scrolling stays native. Never `return false` from touch handlers.
- **p5 imports go through `src/scripts/p5-slim.ts`,** which registers only the needed p5 modules: about 218 KB gzip instead of 365 KB. The full build's friendly-errors module also fetches from jsdelivr. If a p5 call throws "x is not a function", a module is missing there (`accessibility` is required by core).
- **Version pins:** p5 `~2.2` and p5.brush pinned exactly to `2.1.0-beta` (the same versions the live Framer site uses). Import p5.brush from `p5.brush/dist/p5.brush.esm.js`, the prebuilt bundle; its `src/` imports raw `.vert`/`.frag` files that Vite can't load. Don't upgrade to brush 3.x without re-checking the `instance`/`load`/`scaleBrushes` APIs.
- **p5.brush quirks:**
  - `scaleBrushes()` multiplies a global, so the sketches undo the previous scale through `window.__flowerBrushScale`. HMR remounts the sketch.
  - Strokes are buffered and composited later. Its p5 addon flushes them at `postdraw`. The addon only registers if `window.p5` exists when the brush module evaluates. Currently `window.p5` is set later, inside `startFlowers`.
  - `flushActiveComposite` is not exported from the ESM bundle.
- **Fade lesson:** an alpha-white veil over an accumulating canvas stalls at grey (8-bit rounding). Use an additive fade, or composite layers with tint, instead.
