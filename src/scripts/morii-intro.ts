// /morii page-load intro (GSAP + SplitText). One timeline: the hero reel opens, then the title rises word by word
// out of a line mask, then the dek and the details follow. morii.astro picks the style (INTRO); the localhost panel replays it.
// CSS in morii.astro hides these elements until this runs (with a 2.5s failsafe), and never under reduced motion.
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(SplitText, ScrollTrigger);

/** Photos further down (not the demo video): shown blurred, then a progressive blur edge sweeps top to bottom as they
 *  scroll in and leaves them sharp (CSS .pb in morii.astro). Photos in one row go one after another. Plays once.
 *  JS off / reduced motion: they're simply there, sharp. */
export function revealOnScroll() {
	const root = document.querySelector<HTMLElement>(".mo");
	const items = gsap.utils.toArray<HTMLElement>(".mo .photos .ph"); // photos only: the demo video is left as is
	if (matchMedia("(prefers-reduced-motion: reduce)").matches || !items.length) { root?.classList.remove("mo-reveal-pending"); return; }
	gsap.set(items, { "--r": 0 });
	items.forEach((el) => el.classList.add("pb")); // blurred from here until its sweep
	root?.classList.remove("mo-reveal-pending");
	ScrollTrigger.batch(items, {
		start: "top 80%", // a moment after it appears, so you see it blurred first
		once: true,
		onEnter: async (batch) => {
			// wait for the picture itself (lazy), so the sweep clears the photo rather than an empty box; never long
			const decoded = Promise.all(batch.map((el) => el.querySelector("img")?.decode().catch(() => {})));
			await Promise.race([decoded, new Promise((r) => setTimeout(r, 600))]);
			gsap.to(batch, {
				"--r": 1, duration: 1.5, ease: "power2.inOut", stagger: 0.15,
				onComplete() { for (const el of batch) { el.classList.remove("pb"); el.style.removeProperty("--r"); } },
			});
		},
	});
	addEventListener("load", () => ScrollTrigger.refresh()); // images can change the page height
}

export const INTROS = ["rise", "unveil", "iris", "blinds", "curtain", "focus", "none"] as const;
export type Intro = (typeof INTROS)[number];

let tl: gsap.core.Timeline | null = null;
let split: SplitText | null = null;
let blinds: HTMLElement | null = null;
const CLEAR = "clipPath,opacity,visibility,transform,filter";
// Tells the nav it may start its heavy glass now (HomeNav waits for this on [data-page-intro] pages).
const done = () => dispatchEvent(new Event("page-intro-done"));

/** Run the intro. `speed` scales the whole timeline (1 = as designed, 0.5 = twice as slow). */
export async function playIntro(style: Intro, speed = 1) {
	const root = document.querySelector<HTMLElement>(".mo");
	const reel = root?.querySelector<HTMLElement>(".reel");
	const h1 = root?.querySelector<HTMLElement>(".hero h1");
	if (!root || !reel || !h1) return;
	const slide = reel.querySelector<HTMLElement>(".slide.is-center");
	const img = slide?.querySelector<HTMLElement>("img") ?? null;
	const rest = [...root.querySelectorAll<HTMLElement>(".hero .dek, .hero .details > div")];
	const all = [reel, h1, ...rest, ...(img ? [img] : []), ...(slide ? [slide] : [])];

	// Replay: undo the previous run first.
	tl?.kill();
	split?.revert();
	blinds?.remove();
	tl = null; split = null; blinds = null;
	gsap.set(all, { clearProps: CLEAR + ",overflow,borderRadius" });
	if (style === "none" || matchMedia("(prefers-reduced-motion: reduce)").matches) { root.classList.remove("mo-pending"); done(); return; }
	root.classList.add("mo-pending"); // CSS keeps the hero hidden (with its own failsafe) until the timeline exists

	// Start once the first screen is decoded and the font is in (SplitText measures lines), but never wait long.
	const ready = Promise.all([img instanceof HTMLImageElement ? img.decode().catch(() => {}) : null, document.fonts.ready]);
	await Promise.race([ready, new Promise((r) => setTimeout(r, 1200))]);

	if (style === "rise") {
		// Each block comes up from below, fading in and coming into focus: image, title, dek, details.
		tl = gsap.timeline({ onComplete: () => { gsap.set(all, { clearProps: CLEAR }); done(); } });
		tl.timeScale(speed);
		const rise = { duration: 1.4, ease: "expo.out" };
		// The reel's unblur goes on the screen image, not the reel: a filter on the reel re-renders its backdrop-filter edge every frame (dropped frames on load).
		tl.fromTo(reel, { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, ...rise }, 0);
		if (img) tl.fromTo(img, { filter: "blur(16px)" }, { filter: "blur(0px)", ...rise }, 0);
		tl.fromTo([h1, ...rest], { autoAlpha: 0, y: 48, filter: "blur(16px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", ...rise, stagger: 0.12 }, 0.12);
		root.classList.remove("mo-pending");
		return;
	}

	split = SplitText.create(h1, { type: "lines,words", mask: "lines", linesClass: "mo-line", wordsClass: "mo-word" });
	tl = gsap.timeline({
		defaults: { ease: "expo.out" },
		onComplete: () => {
			// Hand the layout back: real text (reflows on resize) and no leftover inline styles.
			split?.revert(); split = null;
			blinds?.remove(); blinds = null;
			gsap.set(all, { clearProps: CLEAR + ",overflow,borderRadius" });
			done();
		},
	});
	tl.timeScale(speed);
	// the screen settles inside its own rounded frame, not past it
	if (slide) gsap.set(slide, { overflow: "clip", borderRadius: 8 });

	// 1. The reel
	// Scale only: a blur here would re-run the reel's backdrop-filter edge every frame (heavy on weak GPUs).
	const settle = (from: number, at = 0) => img && tl!.fromTo(img, { scale: from }, { scale: 1, duration: 2, ease: "expo.out", force3D: true }, at);
	if (style === "unveil") {
		// A thin line across the middle opens to the full frame while the screen settles from 1.35x
		tl.fromTo(reel, { clipPath: "inset(49.5% 0% 49.5% 0% round 4px)" }, { clipPath: "inset(0% 0% 0% 0% round 4px)", duration: 1.5, ease: "expo.inOut" }, 0);
		settle(1.35, 0.2);
	} else if (style === "iris") {
		tl.fromTo(reel, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 1.6, ease: "expo.inOut" }, 0);
		settle(1.25, 0.15);
	} else if (style === "curtain") {
		tl.fromTo(reel, { clipPath: "inset(0% 50% 0% 50% round 4px)" }, { clipPath: "inset(0% 0% 0% 0% round 4px)", duration: 1.5, ease: "expo.inOut" }, 0);
		settle(1.3, 0.15);
	} else if (style === "blinds") {
		// White slats over the reel lift away from the centre outwards
		const n = 8;
		blinds = Object.assign(document.createElement("div"), { className: "mo-blinds", ariaHidden: "true" });
		blinds.innerHTML = "<i></i>".repeat(n);
		reel.append(blinds);
		tl.to(blinds.children, { scaleY: 0, duration: 1.1, ease: "expo.inOut", stagger: { each: 0.07, from: "center" } }, 0);
		settle(1.2, 0.1);
	} else if (style === "focus") {
		tl.fromTo(reel, { autoAlpha: 0, scale: 0.9, filter: "blur(24px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 1.6, ease: "expo.out" }, 0);
	}

	// 2. Title: words rise out of their line, slightly tilted, and straighten
	tl.from(split.words, { yPercent: 115, rotate: 4, transformOrigin: "0% 100%", duration: 1.2, stagger: 0.045 }, style === "focus" ? 0.35 : 0.75);
	// 3. Dek, then the details
	tl.fromTo(rest, { autoAlpha: 0, y: 18, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1, stagger: 0.09, ease: "power3.out" }, ">-0.85");
	// Every from-state is now applied inline, so the CSS hide can go without a flash.
	root.classList.remove("mo-pending");
}
