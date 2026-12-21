---
paths:
  - "src/pages/{sleep-debt,research-map,diagram-review}.astro"
  - "src/content/sleep*.ts"
  - "src/components/research/**"
---

# Research case study `/sleep-debt` (systems-thinking sleep project)
- Source of truth = Figma file MPYqYQENRBHMmotJcWXIOi, frame **120:15 "Case — Sleep Systems v4"** (no auto-layout; 800 px text / 1000 px figures; layout grids 800 + 1000). Edit wording in Figma first, then `src/content/sleep.ts` (`**…**` = bold, rendered by `md()` in the page).
- Page `src/pages/sleep-debt.astro`; charts are build-time SVG components in `src/components/research/` (ProcessChart, DelayChart, BodyClockChart, ActorOrbits, ReframeChart, VerdictBoard) + `SleepMap` (interactive loop map, data `src/content/sleep-map.ts`) + `FlowPlayer` (auto-playing prototype walkthrough, steps in `sleep.ts`). `/research-map` = standalone map check page.
- Spacing tokens on `.cs`: `--s-section`, `--s-figure`, `--s-head`; a `.fig` that ends a `.sec` has no bottom margin (prevents double gaps). Lightbox is `dialog.lightbox` (don't reuse class `lb` — VerdictBoard SVG labels use it).
- Chart style: no panel backgrounds (beige `#f3f3ef` panels removed from ActorOrbits + SleepMap 2026-11-20, Piyush's call — Figma still has them); hairlines `#dededa`; ink-only data marks; loop-map palette red `#c2413b` / blue `#2b6cb0` / grey (red–green failed the CVD validator, ΔE 6.3). Sources live only in the Sources list, never under charts.
- Screens are exports of Figma "Flows v2" (82:2) frames cropped to 393×852 by render-bounds offset (A1/B1 x=0, A5/B7 x=120, others x=120 of 1026 @2x), rounded corners baked in.
