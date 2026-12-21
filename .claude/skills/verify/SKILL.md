---
name: verify
description: Check a change to this site actually works before calling it done - build, load the changed pages in headless Chrome, catch page errors and failed requests, and exercise the changed behaviour. Use after editing pages, components, scripts or styles.
---

# Verify a site change

Piyush checks how things look in his own Chrome. This skill proves the mechanics: the build passes, the changed page loads without errors, and the changed behaviour does what was asked. Never open the in-app browser.

1. **Build.** `npm run build` (about 5 s). A failure here is the first thing to fix. The Stop hook runs the same build, so a broken build sends you back anyway.
2. **Load the changed pages.** `node scripts/verify/verify.cjs <page> 1440,390` serves `dist/` itself and reports page errors, 4xx/5xx requests and broken images per width. Use `""` for Home, else the page name (`morii`, `okcupid`, ...). On Home, "broken image" lines for lazy project pictures are a known false alarm: its custom smooth scroll stops the script's scrolling, and the images load once scrolled into view.
3. **Exercise the change itself.** Write a short playwright script for what changed (hover the element, measure its box, scroll to the section, read the computed style) and print the numbers. Load `scripts/verify/lib.cjs` (`serveDist`, `launch`: system Chrome with SwiftShader, so WebGL works). Also try one thing that should not happen (the old state, a narrow screen, reduced motion).
4. **Report** what you ran and what it printed, plus anything you could not check (real phone, real GPU, how it feels). Screenshots only when a number can't say it; he judges the look himself.
