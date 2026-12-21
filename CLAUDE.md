# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is
Astro rebuild of Piyush's Framer portfolio (live: work-piyush.framer.website, Framer project `Portfolio--TYbVFoqupMNceQw99BVA`, reachable via the Framer MCP). Migration is page by page. Layouts mostly match Framer; Home and About get redesigned. Built so far: `/about`, the 404 page, and all four case studies `/branding`, `/sukhisoul`, `/crd`, `/okcupid`. `/` = Home, built 2026-11-18 from Figma frame **14:74 "Desktop - 2"** (grey boxes = placeholders, gap under hero = Selected Work). Uses `Base` + `HomeNav` + `src/styles/home.css` spacing tokens; scroll-shrinking hero; About = live iframe of /about zoomed to full screen, then navigates (view transition). Progress log and next micro-task: `SESSIONS.md`.

## Commands
- `npx astro dev --background` starts the dev server on :4321 (see AGENTS.md). Manage it with `npx astro dev status|stop|logs`.
- `npm run build` builds to `dist/`. `npm run preview` serves the build.
- There are no tests or linter. To verify, build, then run a headless-Chrome check with playwright-core using system Chrome (`C:/Program Files/Google/Chrome/Application/chrome.exe`, args `--use-angle=swiftshader --enable-unsafe-swiftshader` so WebGL works). Take screenshots and capture `pageerror`. Piyush views the result in his own Chrome; don't open an in-app browser.

## Architecture
- **No UI framework.** Pages are `.astro` files plus plain CSS. Interactive code is vanilla TS inside a `<script>` block. Don't add React unless a feature genuinely needs it. One exception: the nav's liquid glass (`src/scripts/nav-glass.tsx`) mounts a React layer into plain HTML; don't edit `src/components/liquid-glass/`.
- **Fonts are self-hosted woff2 files in `public/fonts/`**, declared with `@font-face` in `src/styles/global.css`:
  - Geist Mono (headings)
  - Geist Pixel Triangle (tagline)
  - Google Sans Flex (body)
  
  The files come from the `geist` and `@fontsource-variable/google-sans-flex` npm packages. No font or asset CDNs (privacy constraint).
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
