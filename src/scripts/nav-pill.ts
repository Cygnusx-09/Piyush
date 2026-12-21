import { ripple } from "./nav-wave";

// The travelling pill of the nav: it rests open on the page you are on, glides to whatever is under the cursor (Piyush,
// an icon, Contact), then goes home.
// Two springs per thing that moves (position, size), stepped together so the pill and the words stay in one motion.

// Eyeball-tunable. Higher SPEED = snappier; DAMP 1 = no overshoot, lower = bouncier.
const TRAVEL = { speed: 17, damp: 0.78 }; // the pill along the bar
const OPEN = { speed: 20, damp: 1 }; // a word opening and closing
const SHOW = { speed: 22, damp: 1 }; // the pill appearing and leaving
const LEAN = 3; // px the pill leans after the cursor inside an icon's space
const STRETCH = 0.012; // how much speed stretches the pill
const ICONS_MOVE = true; // the icon you reach comes alive (src/styles/nav-icons.css); false = still icons
const SHUT = 220; // ms the Work folder spends closing and shut, before it opens
const OPEN_FOR = 950; // ms it is open with its document, before it returns to how it started (Infinity = stays open while you are on it)
const PLAY = 1150; // ms, longer than the longest icon animation

type Spring = { x: number; v: number };
const spring = (x = 0): Spring => ({ x, v: 0 });
const step = (s: Spring, to: number, { speed, damp }: { speed: number; damp: number }, dt: number) => {
	// small fixed steps, so a dropped frame can't throw it
	for (let left = dt; left > 0; left -= 1 / 240) {
		const h = Math.min(left, 1 / 240);
		s.v += (speed * speed * (to - s.x) - 2 * damp * speed * s.v) * h;
		s.x += s.v * h;
	}
};
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

export function navPill(header: HTMLElement) {
	const bar = header.querySelector<HTMLElement>("[data-nav-bar]")!;
	const links = [...bar.querySelectorAll<HTMLElement>("[data-nav]")];
	const still = matchMedia("(prefers-reduced-motion: reduce)");

	// One pill for the whole row (Piyush 2026-12-17: "the pill is coming with the cursor"). Each glass body
	// (Back, Piyush, the bar, Contact) keeps its own pill element and shows the part of the one pill inside it,
	// so the pill slides out of one body and into the next. Left to right:
	type Host = { el: HTMLElement; pill: HTMLElement };
	const hostOf = (el: HTMLElement | null, sel: string): Host | null => {
		const pill = el?.querySelector<HTMLElement>(sel);
		return el && pill ? { el, pill } : null;
	};
	const contactWrap = header.querySelector<HTMLElement>("[data-contact]");
	const barHost: Host = { el: bar, pill: header.querySelector<HTMLElement>("[data-nav-pill]")! };
	const hosts = [
		hostOf(header.querySelector("[data-way]"), "[data-chip-pill]"),
		hostOf(header.querySelector("[data-me]"), "[data-chip-pill]"),
		barHost,
		hostOf(header.querySelector("[data-contact-trigger]"), "[data-contact-pill]"),
	].filter((h): h is Host => !!h);
	// what the pill can rest on: a whole pill (Back, Piyush, Contact) or one of the bar's links (whose word opens)
	type Item = { el: HTMLElement; host: Host; link: number }; // link: index in links, or -1
	const items: Item[] = [];
	for (const h of hosts) {
		if (h === barHost) links.forEach((el, link) => items.push({ el, host: h, link }));
		else items.push({ el: h.el, host: h, link: -1 });
	}

	const open = links.map(() => spring());
	// Back folds like the bar's links when HomeNav's BACK_FOLDS is on: an arrow until the pill reaches it
	const fold = header.querySelector<HTMLElement>("[data-way].folds");
	const foldOpen = spring();
	let foldW = 0; // Back starts hidden (HomeNav shows it only if you came from this site), so its word is measured once it has a size
	const measureFold = () => {
		const w = fold?.querySelector<HTMLElement>(".way-word > span")?.getBoundingClientRect().width ?? 0;
		if (w) (foldW = w), fold!.style.setProperty("--w", `${w.toFixed(2)}px`);
	};
	const at = spring(); // pill centre, px from the screen's left edge
	const wide = spring(); // pill width
	const shown = spring();
	let target = -1; // index in items
	let lastPlace = { x: 0, w: 0 };
	let lean = 0;
	let raf = 0;
	let last = 0;
	let first = true; // on load the pill is simply there, no motion

	// each pill is as wide as its own word needs
	const px = (name: string) => parseFloat(getComputedStyle(header).getPropertyValue(name));
	let cell = 0;
	let pad = 0; // glass edge → pill
	let round = 0; // the pill as a circle: its smallest width
	let openW: number[] = [];
	const measure = () => {
		cell = px("--cell");
		pad = px("--pad");
		round = px("--bar-h") - 2 * pad;
		openW = links.map((a) => {
			const w = a.querySelector<HTMLElement>(".word > span")!.getBoundingClientRect().width;
			a.style.setProperty("--w", `${w.toFixed(2)}px`);
			// phones: words stay shut (.word hidden), so an open link is one cell
			return a.querySelector<HTMLElement>(".word")!.offsetParent ? px("--inset-icon") + px("--inset-word") + px("--icon") + w : cell;
		});
		foldW = 0;
		measureFold();
		if (target >= 0) wake();
	};
	// Words differ in width, so the bar changes size as the pill moves and icons slide a little under the cursor.
	// To keep the pill from flipping back and forth, ask where link i will be once it is open.
	const holds = (i: number, x: number) => {
		if (i < 0) return false;
		const left = bar.getBoundingClientRect().left + pad + cell * i; // the bar hangs from its left edge
		return x >= left && x <= left + openW[i];
	};
	const pick = (under: number, x: number) => {
		const now = items[target]?.link ?? -1;
		if (holds(now, x)) return now;
		if (holds(under, x)) return under;
		const other = links.findIndex((_, i) => holds(i, x));
		return other >= 0 ? other : under;
	};

	const paint = () => {
		links.forEach((a, i) => a.style.setProperty("--open", clamp(open[i].x).toFixed(4)));
	};
	const placeOf = (it: Item) => {
		// live layout: a link's space is still opening while the pill travels to it
		const r = it.el.getBoundingClientRect();
		return { x: r.left + r.width / 2, w: it.link >= 0 ? r.width : Math.max(round, r.width - 2 * pad) };
	};
	const frame = (now: number) => {
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
		last = now;
		const jump = still.matches || first;
		first = false;
		const want = items[target]?.link ?? -1;
		open.forEach((s, i) => (jump ? (s.x = +(i === want)) : step(s, +(i === want), OPEN, dt)));
		paint();
		const wantFold = +(!!fold && items[target]?.el === fold);
		if (fold) {
			if (!foldW) measureFold();
			jump ? (foldOpen.x = wantFold) : step(foldOpen, wantFold, OPEN, dt);
			fold.style.setProperty("--open", clamp(foldOpen.x).toFixed(4));
		}
		if (target >= 0) {
			const to = (lastPlace = placeOf(items[target]));
			// from nothing the pill starts where it is wanted; otherwise it travels
			if (jump || shown.x < 0.02) Object.assign(at, spring(to.x)), Object.assign(wide, spring(to.w));
			step(at, to.x + (jump ? 0 : lean), TRAVEL, dt);
			step(wide, to.w, OPEN, dt);
		} else if (shown.x > 0.02) {
			step(wide, round, OPEN, dt);
			step(at, lastPlace.x, TRAVEL, dt);
		}
		jump ? (shown.x = +(target >= 0)) : step(shown, +(target >= 0), SHOW, dt);

		const pull = clamp(Math.abs(at.v) * STRETCH, 0, 14);
		const half = (wide.x + pull) / 2;
		const left = at.x - half;
		const right = at.x + half;
		const scale = (0.7 + 0.3 * clamp(shown.x)).toFixed(3);
		// each glass body shows the part of the pill inside it
		for (const h of hosts) {
			const r = h.el.getBoundingClientRect();
			const a = Math.max(left, r.left + pad);
			const b = Math.min(right, r.right - pad);
			const w = b - a;
			if (!r.width || w < 1) {
				h.pill.style.opacity = "0";
				continue;
			}
			h.pill.style.width = `${w.toFixed(2)}px`;
			h.pill.style.transform = `translateX(${(a - r.left).toFixed(2)}px) scale(${scale})`;
			h.pill.style.opacity = (clamp(shown.x) * clamp(w / 8)).toFixed(3);
			h.el.dispatchEvent(new Event("glass-measure"));
			h.pill.dispatchEvent(new Event("glass-measure"));
		}
		// a word turns white by how much of the pill is under its icon
		links.forEach((a, i) => {
			const p = placeOf(items.find((it) => it.link === i)!);
			const under = clamp((Math.min(right, p.x + 10) - Math.max(left, p.x - 10)) / 20);
			a.style.setProperty("--shift", `${(i === want ? clamp((left + right) / 2 - p.x, -LEAN, LEAN) * clamp(open[i].x) : 0).toFixed(2)}px`);
			a.style.setProperty("--lit", (under * clamp(shown.x)).toFixed(3));
		});

		const busy = [...open.map((s, i) => [s, +(i === want)] as const), [shown, +(target >= 0)] as const, [foldOpen, wantFold] as const].some(([s, to]) => Math.abs(s.x - to) > 0.001 || Math.abs(s.v) > 0.01);
		const moving = Math.abs(at.v) > 0.5 || Math.abs(wide.v) > 0.5;
		if (busy || moving) raf = requestAnimationFrame(frame);
		else (raf = 0), (last = 0);
	};
	const wake = () => {
		if (!raf) raf = requestAnimationFrame(frame);
	};
	// At rest: Contact while its box is open, else the page (on Home, the section) you are on.
	const rest = () => {
		// …or while the site footer fills the screen (HomeNav sets data-at-contact; 2026-12-22, "Highlight Contact")
		if (contactWrap?.hasAttribute("data-open") || header.hasAttribute("data-at-contact")) return items.findIndex((it) => it.host.el.matches("[data-contact-trigger]"));
		const i = links.findIndex((a) => a.hasAttribute("aria-current"));
		if (i >= 0) return items.findIndex((it) => it.link === i);
		// no icon is current (Home's intro): rest on Piyush, who is this page
		return items.findIndex((it) => it.el.matches("[data-me][aria-current]"));
	};
	const go = (i: number) => {
		target = i;
		wake();
	};
	const itemAt = (node: Node) => items.findIndex((it) => it.el.contains(node));

	// Only for what you reach yourself, not when scrolling moves the pill. One still playing is left to finish.
	let alive = -1;
	let folder: number[] = []; // its timers
	const toRest = (a: HTMLElement) => ["data-live", "data-opened"].forEach((n) => a.removeAttribute(n));
	const enliven = (i: number) => {
		if (!ICONS_MOVE || i === alive) return;
		folder.forEach(clearTimeout);
		if (links[alive]) toRest(links[alive]);
		alive = i;
		const a = links[i];
		if (!a) return;
		a.setAttribute("data-live", "");
		folder = [window.setTimeout(() => a.setAttribute("data-opened", ""), SHUT)];
		if (OPEN_FOR < Infinity) folder.push(window.setTimeout(() => toRest(a), SHUT + OPEN_FOR));
		if (a.hasAttribute("data-play")) return;
		a.setAttribute("data-play", "");
		const line = a.querySelector<SVGPathElement>(".te-cursor"); // only Lab has one
		if (line && !still.matches) ripple(line);
		setTimeout(() => a.removeAttribute("data-play"), PLAY);
	};
	bar.addEventListener("pointerdown", (e) => {
		if (e.pointerType !== "touch") return;
		enliven(links.findIndex((a) => a.contains(e.target as Node)));
		setTimeout(() => enliven(-1), SHUT + PLAY);
	});

	header.addEventListener("pointermove", (e) => {
		if (e.pointerType === "touch") return;
		let i = itemAt(e.target as Node);
		if (i < 0) return;
		if (items[i].link >= 0) {
			const l = pick(items[i].link, e.clientX);
			i = items.findIndex((it) => it.link === l);
		}
		const r = items[i].el.getBoundingClientRect();
		lean = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * LEAN;
		go(i);
		enliven(items[i].link);
	});
	header.addEventListener("pointerleave", () => {
		lean = 0;
		const focused = items.findIndex((it) => it.el.matches(":focus-visible"));
		go(focused >= 0 ? focused : rest());
		enliven(items[focused]?.link ?? -1);
	});
	header.addEventListener("focusin", (e) => {
		if (!(e.target as Element).matches(":focus-visible")) return;
		lean = 0;
		const i = items.findIndex((it) => it.el === e.target);
		if (i < 0) return;
		go(i);
		enliven(items[i].link);
	});
	header.addEventListener("focusout", (e) => {
		if (!header.contains(e.relatedTarget as Node) && !header.matches(":hover")) go(rest()), enliven(-1);
	});
	// Contact's box opening or closing moves where the pill rests
	if (contactWrap) new MutationObserver(() => !header.matches(":hover") && go(rest())).observe(contactWrap, { attributes: true, attributeFilter: ["data-open"] });

	measure();
	document.fonts.ready.then(measure);
	addEventListener("resize", measure);
	if (rest() >= 0) go(rest());

	// the section changed while scrolling: follow it, unless the pill is busy under the cursor or the keyboard
	return { refresh: () => !header.matches(":hover") && !header.querySelector(":focus-visible") && go(rest()) };
}
