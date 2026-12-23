# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is
Astro rebuild of Piyush's Framer portfolio (live: work-piyush.framer.website, Framer project `Portfolio--TYbVFoqupMNceQw99BVA`, reachable via the Framer MCP), page by page. Framer ports: `/about`, 404, `/branding`, `/sukhisoul`, `/crd`, `/okcupid`. Built new from his own designs: `/` (Home), `/morii`, `/sleep-debt`. Ported from his separate Lab site (2026-12-23): `/lab` (see its header comment; `LAB_LOCAL` in `src/content/lab.ts` switches links back to piyush-lab.vercel.app). Check pages: `/canvas` (localhost only), `/research-map`, `/diagram-review`. Home uses `Base` + `HomeNav` + `src/styles/home.css` tokens; the header comment of `src/pages/index.astro` names its current design source and the saved earlier versions. Progress log and next micro-task: `SESSIONS.md`.

## Commands
- `npx astro dev --background` starts the dev server on :4321 (see AGENTS.md). Manage it with `npx astro dev status|stop|logs`.
- `npm run build` builds to `dist/`. `npm run preview` serves the build.
- There are no tests or linter. To verify, build, then run a headless-Chrome check with playwright-core using system Chrome (`C:/Program Files/Google/Chrome/Application/chrome.exe`, args `--use-angle=swiftshader --enable-unsafe-swiftshader` so WebGL works). Take screenshots and capture `pageerror`. Piyush views the result in his own Chrome; don't open an in-app browser.

## Architecture
- **No UI framework.** Pages are `.astro` files plus plain CSS. Interactive code is vanilla TS inside a `<script>` block. Don't add React unless a feature genuinely needs it. One exception: the nav's liquid glass (`src/scripts/nav-glass.tsx`) mounts a React layer into plain HTML; don't edit `src/components/liquid-glass/` (one approved exception, 2026-12-22: `engine.ts` exports its VERTEX/MIX/FRAGMENT shader texts for `src/scripts/glass-warmup.ts`, which pre-builds them so the glass no longer freezes the page; original in `../versions/liquid-glass-before-parallel-compile-2026-12-22/`).
- **One font: Google Sans Flex, everywhere** (Piyush, 2026-12-21: "no matter what … unless I say otherwise specifically"). Every new element, page, chart, canvas-drawn text and preload uses `"Google Sans Flex", system-ui, sans-serif` (file `GoogleSansFlex-wght.woff2`). Another face only when he names it for that element. The Geist, Geist Mono, Geist Pixel Triangle and Satoshi `@font-face` rules stay declared in `global.css` / `case.css` but nothing uses them (an unused @font-face downloads nothing). Self-hosted from npm packages; no font or asset CDNs (privacy constraint).
- **Colour tokens** carried over from Framer are in `:root` in `global.css`: `--black-900`, `--grey-600`.
- **About copy lives in `src/content/about.ts`.** Empty strings are not rendered.

### Flower sketch (About background)
Details → `.claude/rules/flower-sketch.md` (auto-loads when touching these files; read it manually if it did not load).

### 404 page: "Path home" (`src/pages/404.astro` + `src/scripts/halftone-path.ts`)
Details → `.claude/rules/404-path-home.md` (auto-loads when touching these files; read it manually if it did not load).

### Case studies (`/branding`, `/sukhisoul`, `/crd`, `/okcupid`, `/morii`)
Details → `.claude/rules/case-studies.md` (auto-loads when touching these files; read it manually if it did not load).

### Research case study `/sleep-debt` (systems-thinking sleep project)
Details → `.claude/rules/sleep-debt.md` (auto-loads when touching these files; read it manually if it did not load).
