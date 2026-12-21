# Site audit — 2026-11-14

Scope: everything built so far (`/about`, `/branding`, `/sukhisoul`, `/crd`, `/okcupid`, 404; `/` is still the Astro placeholder).
Measured on the production build with headless Chrome: phone = 390px + 4× CPU slowdown + ~1.6 Mbps / 150 ms network; desktop = 1440px, unthrottled. Accessibility via axe-core 4.10. Sizes below are uncompressed (the test server doesn't gzip); a real host roughly halves text/SVG.

Priority: **P0** = blocks sharing the site · **P1** = clear win, small effort · **P2** = worth doing · **P3** = polish.

---

## 1. Performance

| Page | Phone LCP | Desktop LCP | CLS (desktop) | Transfer (desktop, full scroll) |
|---|---|---|---|---|
| about | 1.1 s | 0.12 s | 0.001 | 861 KB (701 KB is JS) |
| branding | 1.0 s | 0.19 s | 0 | 2.2 MB |
| sukhisoul | 1.2 s | 0.15 s | 0 | 1.3 MB |
| crd | 1.1 s | 0.12 s | 0 | 1.5 MB |
| okcupid | 1.8 s | 0.18 s | **0.145** | 1.9 MB |

> **Done 2026-11-14:** labo mark (621 KB SVG → 43 KB lossless WebP, lazy), Satoshi preloads (okcupid CLS 0.145 → 0), About sketch loads on first pointer move (701 → 3 KB initial JS), okcupid affinity-map scroll shift, share tags (og:image/canonical wait on a domain). Open: P3 AVIF, Satoshi Variable.

LCP is good everywhere (< 2.5 s even on throttled phone). Two real problems, both cheap:

- **P1 — Footer "ラボ" mark is 621 KB and loads eagerly on every case study.** `src/assets/case/marks/labo.svg` is two traced brush-stroke paths at full precision. It's the single biggest file on every page (≈ a third of okcupid's total) and it downloads at page load, competing with the hero. Fix: `loading="lazy" decoding="async"` on the `<img>` in `BlurMark.astro` (one line), and shrink the file — SVGO at 1-decimal precision, or export a 2× WebP (~30 KB). The blur/glitch filter works on either.
- **P1 — Layout shift on /okcupid (CLS 0.145, "poor" > 0.1).** The 5rem hero title first renders in the fallback font, wraps to 3 lines, then Satoshi arrives and it re-wraps to 2 — everything below jumps ~95 px. Fix: preload the Satoshi weights used above the fold on case pages (Medium, Regular, Bold) and/or give the fallback a `size-adjust` so it occupies the same width.
- **P1 — Wrong font preloaded on case pages.** `Base.astro` preloads Geist Mono on every page; case studies never use it (50 KB wasted, and it steals bandwidth from Satoshi). Move that preload to About/404 only and preload Satoshi in `CaseLayout`. Fixes most of the point above.
- **P2 — About ships ~700 KB of JS (≈ 220 KB gzipped)** for the flower trail (p5 + p5.brush). It's deferred to idle so it doesn't hurt LCP, but on phones that's a lot of data for a pointer effect that barely gets used on touch. Option: load it on first `pointermove`, and skip it when `navigator.connection.saveData` is on.
- **P3 — Images:** all WebP already. Astro's `<Picture formats={["avif","webp"]}>` would cut another ~20–30% on the photo-heavy pages (branding 2 MB). Check your host serves Brotli/gzip (Vercel/Netlify do by default).
- **P3 — Satoshi = up to 7 separate files on one page.** One Satoshi Variable file would replace them (same licence: self-host, unmodified).

## 2. UX

- **P0 — There is no Home page.** The logo, "Home" link in the footer, and nav "Work" (`/#okcpid01`) all lead to the Astro starter page. Nothing can be shared until `/` exists. *(Piyush is designing it in Figma; build waits for his frame.)*
- **P0 — About has no content.** All four bio slots in `src/content/about.ts` are empty, so the page is a name, a clock and a portrait. For masters applications this is the page reviewers open first: who you are, what you investigate, how to reach you, CV.
- **P1 — Case studies don't say up front what you did or what came of it.** A reviewer decides in ~30 s. Add a fixed "at a glance" block under each hero: *Problem · My role · Team · Duration · Methods · Outcome*. Today only okcupid states your contribution; crd and branding never do.
- **P1 — Dense boards are unreadable on phone.** Affinity map, journey map, IA, wireframes, timeline shrink to 366 px wide; their captions are 8 px (`0.5rem`, inherited from Framer). Add tap-to-zoom (a lightbox) and lift captions to ≥ 12 px.
- **P2 — okcupid hero phones are 47 px wide on phone** (six in a row). A swipeable row (CSS scroll-snap, no JS) would make them legible.
- **P2 — Very long pages with no wayfinding.** okcupid is ~25,000 px (~28 screens) on desktop. A small sticky section index (Research · Synthesis · Concept · Solution) or a reading-progress hint would help orientation.
- **P2 — "Next Project" doesn't say which project.** Show the next title (and maybe a thumbnail) — it's the main path between case studies.
- **P2 — okcupid repeats its problem statement word-for-word** ("The Problem" near the top and "Problem Statement" halfway down). Keep one, or make the second one the sharpened version.
- **P3 — `mailto:` and `tel:` links open `target="_blank"`** (footer, 4 per page) — on some browsers that leaves an empty tab. Drop the target on those.
- **P3 — No share preview.** *(Done except og:image/canonical, which need the domain.)* No `og:image` / `og:title` / canonical on any page, and About has no meta description. Links pasted into email/LinkedIn/WhatsApp show bare URLs.

## 3. Accessibility (axe-core)

> **Done 2026-11-14:** all items below are fixed. axe-core reports 0 violations on every built page (only the placeholder `/` remains); every link is ≥ 24px tall on phone. The 404 "focus ring" item was a false alarm (focus wrapping back to the document). See SESSIONS.md for the exact colour changes.

- **P1 — Contrast below WCAG AA (4.5:1)** — all colours carried over from Framer:
  - grey tag chips `#747474` on `#e1e1e1` = 3.57:1 (branding hero tags, sukhisoul overview tags — 16 instances on sukhisoul)
  - crd fact labels `#8e8e8e` on white = 3.27:1
  - okcupid "Reflections / Learning" body `#8b8b8b` = 3.4:1
  Nudging each to ~`#6b6b6b` keeps the look and passes.
- **P1 — Small tap targets on phone:** nav links (Work / Lab. / About / Contact) are 19 px tall, Back to top / Next Project 20 px, footer emails 19 px — below the 24 px WCAG 2.2 minimum. Add vertical padding (invisible) rather than changing type.
- **P2 — Heading/semantics:** `/branding` has no `<h1>`; sukhisoul's and crd's fact lists put `<div>` wrappers inside `<dl>` in a way screen readers can't parse (axe "definition-list" / "dlitem", serious).
- **P3 —** external links open new tabs with no hint; 404 has one focusable element without a visible focus ring. Keyboard focus rings are otherwise present everywhere — good.

## 4. Interactions

The case studies are now fully static (Framer's appear effects were dropped on purpose). Interaction ideas that serve the reader rather than decorate, in order of value:

1. **Lightbox / zoom on research boards** (affinity, journey, IA, wireframes) — the single most useful interaction for these pages; also fixes the phone legibility problem.
2. **Hero screen cycle on okcupid** — Framer's `wire1` component already has 8 variants built to cycle through onboarding screens (the page pins one static variant). A slow, pausable cross-fade of the real screens would show the flow instead of a static row. Respect `prefers-reduced-motion`.
3. **Next-project hover preview** — reveal the next case's hero image on hover of "Next Project"; on touch, show it inline.
4. **Section index that tracks scroll** for the long case studies (IntersectionObserver, no library).
5. Keep the 404 and About sketches as the "creative coding" signature — they're the strongest interaction work on the site and differentiate it. The case studies benefit more from clarity than from motion.

## 5. Writing

Overall: the research content is genuinely strong — crd's insight on *research fatigue* ("rehearsed, performative responses") and okcupid's move to *mental-model research* are exactly the HCI-literate angles reviewers look for. The writing undersells them. Main issues, most important first:

1. **Your role is mostly invisible.** Nearly everything is "we". Reviewers (and admissions) need to know what *you* decided. Keep "we" for team work, but add one "I" line per section where you led something: "I ran the 7 usability sessions and synthesised them into…".
2. **Outcomes are missing or unproven.** sukhisoul ends with "Will update soon!"; okcupid never tests the redesign; branding has no client response; crd has no recommendations. Even a small result ("in 5 test sessions, 4/5 users could explain the match score") or a "what I'd test next" line closes the loop.
3. **Claims without numbers.** "Most users felt their matches weren't compatible" — you had 80 survey responses; give the actual count ("N of 80"). Same for "most couldn't explain the score".
4. **Facts that contradict each other.** okcupid's Reflections say "the whole process in just one week"; the timeline and affinity text say a 12-day sprint. sukhisoul lists "2025-26" as the year but "June – August 2025" and "Feb – April 26" as phases.
5. **Bold is overused.** Many paragraphs bold 2–4 phrases, so nothing stands out. One bolded idea per paragraph, max.
6. **Methods listed, not connected.** "We adopted Lean UX", "ran an Affinity Mapping session" — tie each method to the decision it changed ("…which showed onboarding, not matching, was where trust broke").
7. **Mechanics (fix in one pass):**
   - Missing words/punctuation: "Checkmarks are they carry a universal meaning"; "…social dynamics a foundation for…" (crd); "…replaces email Reducing fake accounts…"; "…"About Me" they let personality…"; "what people look in people"; "-After understanding…" (stray hyphen).
   - Run-ons / missing full stops: "…together, we decided to go again with research first this time" (no period); "…the UI it was that we had been designing for users we had imagined" (needs a dash).
   - Inconsistent capitalisation: "Research And Design Process", "Brand identity Design", "semi structured interviews", "Development team" vs "Design Team".
   - Dashes: use en dash for ranges ("June–August 2025", "Feb–Apr 2026") and an em dash for asides ("old-city icon — a bakery…", currently " - ").
   - Straight vs curly quotes are mixed across pages.
8. **Headlines:** okcupid's ("Rebuilding trust in compatibility matching for OkCupid.") is the model — specific, outcome-shaped. sukhisoul's ("This one mistake changed our design process entirely") reads as clickbait; name the mistake: "We shipped an MVP without talking to users. Here's what the redesign fixed."

## Suggested order

1. Home + About content (P0) — Home waits for Piyush's Figma design.
2. ~~One P1 batch: lazy-load + shrink `labo.svg`, font preloads, contrast, tap targets, branding `<h1>`, mailto targets, OG tags.~~ Done 2026-11-14 (og:image/canonical wait on the domain).
3. Writing pass per case study: "at a glance" block, one "I" line per section, numbers, the mechanics list above.
4. Lightbox for research boards.
