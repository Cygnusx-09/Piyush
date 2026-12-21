---
paths:
  - "src/pages/404.astro"
  - "src/scripts/halftone-path.ts"
---

# 404 page: "Path home" (`src/pages/404.astro` + `src/scripts/halftone-path.ts`)
- Own vanilla code, inspired by LucasHJin/halftone-flowers (MIT). No React, no deps. Tune everything from `CONFIG` at the top of the script.
- **Pipeline:** a Canvas2D scene at half resolution (`sceneScale`) is uploaded as a texture each frame. One WebGL2 fragment shader turns it into rotated dot screens.
  - `mode: "riso"` (default) stacks three greyscale **plate bands** in the scene canvas: pink, blue, yellow. They are separated by empty gaps, and each band is screened at its own angle and multiplied as ink.
  - `mode: "mono"` is the original black/grey single screen.
- **Never use Canvas2D blend modes there.** `multiply` made Chrome copy the canvas per shape. Draw each ink into its band with plain source-over via `paint(a, b, c, draw)`.
- **Plate bands need gaps.** Without them, anything drawn above the top edge spills into the previous band and shows as stray dots at the bottom of the screen. Samples are also clamped inside their band (`uBand`, `uBandStep`, `uBandH`).
- **Interaction:**
  - A `walker()` turns any moving point into flowers spaced along its path. Jumps over 240px reset instead of piling flowers.
  - The pointer plants flowers and earns the yellow plate: `earned` flowers between `yellowStart` and `yellowFull` fade it in.
  - Pausing opens a big poppy; a tap scatters a burst.
  - Past `maxFlowers`, the oldest wilt.
- **Butterfly:**
  - Wanders the screen on a slow sine loop with smooth steering (`butterflyCruise`, `butterflySpeed`) and sows its own flowers every `butterflySow` px. Those don't earn yellow.
  - Idle `idleDelay` s → leads the ghost path to "← back home", rests `butterflyRest` s, then wanders again.
- **Fallbacks:** reduced motion gets a still, pre-grown, full-colour path with the butterfly resting on the link. Without WebGL2, `body` never gets `.halftone` and the plain-text `<h1>404</h1>` shows.
- **Debug:** `?perf` shows per-stage frame timings. Headless runs are bimodal (~6 ms, occasionally ~44 ms), so sample several runs before concluding anything about speed.
