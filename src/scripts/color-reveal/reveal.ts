// Color Reveal on the page's own text (from watercolor-voice/src/letter-reveal.tsx, in plain TS).
// Paint sweeps in from the top left, one soft block per letter; each block blurs away as its letter comes into focus.
// Afterwards, letters of [data-reveal="hover"] near the mouse turn back into paint and form again.
// The clock only runs while something moves. Without WebGL the text simply stays.
import { HEIGHT, markFor } from "./letters";
import { LOOK } from "./look";
import { createPaint, type Block, type Pose } from "./paint";
import { recolor } from "./scheme";

// ── Timing, in seconds (the approved Color Reveal values) ───────────────────
const BRUSH_IN = 0.55; // one block being painted
const PAINT_SWEEP = 0.8; // corner to corner, first block starting to last
const CHASE = 0.4; // from a block starting to it blurring away; shorter = a thinner band of paint
const BLUR_OUT = 0.6; // one block blurring away
const TEXT_LAG = 0.15; // how far into that its letter starts to show
const STAGGER = 0.05; // each letter of a word after the one before...
const STAGGER_MAX = 0.3; // ...but never longer than this across a whole word
const SLANT = 2; // how diagonal: 0 = straight across, higher = more downwards
const DRYING = 2.5; // how long fresh paint stays darker

// ── Hover ───────────────────────────────────────────────────────────────────
const RANGE = 120; // how far the mouse reaches, % of the type size (0 = off)
const HEAT_UP = 0.15; // a letter turning into paint
const COOL_DOWN = 0.6; // and back again; longer = a longer trail

// ── Softness ────────────────────────────────────────────────────────────────
const STREAK = 26; // blur on a block's moving edge, px at scale 1
const GLOW = 1; // how bright the glow is as a block lands
const GLOW_REST = 0.4; // ...and once it has settled
const DISSOLVE = 16; // how far out of focus a block goes, px at scale 1
const TEXT_BLUR = 0.3; // how blurred a letter starts, in type sizes
const RISE = 0.14; // how far below its place a letter starts, in type sizes
const TYPE = 0.85; // type size against block height
const PAD = 32; // px of canvas past the text, for ragged edges and glow

const FORMED = BLUR_OUT; // seconds from all block to all letter

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (a: number, b: number, x: number) => {
	const t = clamp((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};
// cubic-bezier(0.23, 1, 0.32, 1), solved by bisection
const easeOut = (x: number) => {
	if (x <= 0 || x >= 1) return clamp(x);
	const at = (a: number, b: number, t: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
	let lo = 0;
	let hi = 1;
	for (let i = 0; i < 18; i++) {
		const mid = (lo + hi) / 2;
		if (at(0.23, 0.32, mid) < x) lo = mid;
		else hi = mid;
	}
	return at(1, 1, (lo + hi) / 2);
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

type Letter = { el: HTMLElement; word: HTMLElement; k: number; n: number; hover: boolean; block: Block; born: number; form: number; heat: number; goal: number; shown: number };

// Puts every letter in its own box, exactly where the browser had set it (kerning included).
// Screen readers get the sentence once, whole.
function split(el: HTMLElement): HTMLElement[] {
	const node = el.firstChild;
	if (!(node instanceof Text)) return [];
	const text = node.data.trim().replace(/\s+/g, " ");
	node.data = text;
	const size = parseFloat(getComputedStyle(el).fontSize);
	const range = document.createRange();
	const lefts = [...text].map((_, i) => {
		range.setStart(node, i);
		range.setEnd(node, i + 1);
		return range.getBoundingClientRect().left;
	});
	const spoken = Object.assign(document.createElement("span"), { className: "sr-only", textContent: text });
	spoken.style.userSelect = "none"; // selecting the text must not copy it twice
	const seen = document.createElement("span");
	seen.ariaHidden = "true";
	let i = 0;
	const words = text.split(" ").map((w, n) => {
		if (n) seen.append(" ");
		const word = document.createElement("span");
		word.style.cssText = "display:inline-block;white-space:nowrap";
		for (const ch of w) {
			const s = document.createElement("span");
			s.style.display = "inline-block";
			s.textContent = ch;
			s.dataset.at = String(i++);
			word.append(s);
		}
		i++; // the space
		seen.append(word);
		return word;
	});
	el.replaceChildren(spoken, seen);
	// first read every width, then write
	const gaps = words.flatMap((w) =>
		([...w.children] as HTMLElement[]).slice(0, -1).map((s) => [s, lefts[+s.dataset.at! + 1] - lefts[+s.dataset.at!] - s.getBoundingClientRect().width] as const),
	);
	for (const [s, gap] of gaps) if (Math.abs(gap) > 0.01 && Math.abs(gap) < size) s.style.marginRight = `${(gap / size).toFixed(4)}em`;
	return words;
}

export function colorReveal(root: HTMLElement, play: boolean) {
	const canvas = document.createElement("canvas");
	canvas.ariaHidden = "true";
	canvas.style.cssText = `position:absolute;left:${-PAD}px;top:${-PAD}px;pointer-events:none;mix-blend-mode:multiply`;
	const paint = createPaint(canvas, LOOK);
	if (!paint) return;
	root.prepend(canvas);

	const letters: Letter[] = [];
	for (const el of root.querySelectorAll<HTMLElement>("[data-reveal]"))
		for (const word of split(el))
			([...word.children] as HTMLElement[]).forEach((s, k, all) =>
				letters.push({ el: s, word, k, n: all.length, hover: el.dataset.reveal === "hover", block: { ...markFor(s.textContent!), x: 0, y: 0, h: 0, scale: 1, seed: Math.random() * 50, rgb: rgb(recolor(markFor(s.textContent!).color, LOOK)) }, born: -99, form: -99, heat: 0, goal: 0, shown: -1 }),
			);

	// Blocks share out the width of the real word in their own proportions.
	const measure = () => {
		const r = root.getBoundingClientRect();
		const w = Math.min(r.width + 2 * PAD, innerWidth - r.left + PAD); // never past the screen
		const h = r.height + 2 * PAD;
		canvas.style.width = `${w}px`;
		canvas.style.height = `${h}px`;
		paint.size(w, h);
		let x = 0;
		for (const l of letters) {
			if (!l.k) x = l.word.getBoundingClientRect().left - r.left + PAD;
			const box = l.word.getBoundingClientRect();
			const total = [...l.word.textContent!].reduce((s, c) => s + markFor(c).w, 0);
			const slice = (markFor(l.el.textContent!).w / total) * box.width;
			const scale = parseFloat(getComputedStyle(l.word).fontSize) / (HEIGHT * TYPE);
			Object.assign(l.block, { w: slice + 2 * scale, h: HEIGHT * scale, x: x + slice / 2, y: box.top - r.top + PAD + box.height / 2, scale });
			x += slice;
		}
	};
	measure();

	if (play) {
		const along = letters.map((l) => l.block.x + l.block.y * SLANT);
		const first = Math.min(...along);
		const span = Math.max(...along) - first || 1;
		letters.forEach((l, i) => {
			l.born = ((along[i] - first) / span) * PAINT_SWEEP;
			l.form = l.born + CHASE + l.k * Math.min(STAGGER, STAGGER_MAX / l.n);
		});
	}

	let time = 0;
	let last = 0;
	let raf = 0;
	let started = !play; // the paint waits until the text is on screen
	let mouse: { x: number; y: number } | null = null; // in the window
	let from: { x: number; y: number } | null = null; // last frame, on the canvas

	// seconds into the swap: 0 = all block, FORMED = all letter. The mouse runs it backwards.
	const swapped = (l: Letter) => (time - l.form < FORMED ? time - l.form : FORMED * (1 - l.heat));

	const warm = (dt: number) => {
		const ready = letters.every((l) => time - l.form >= FORMED);
		let to: typeof from = null;
		if (mouse && ready) {
			const r = root.getBoundingClientRect();
			to = { x: mouse.x - r.left + PAD, y: mouse.y - r.top + PAD };
		}
		const a = from ?? to;
		from = to;
		for (const l of letters) {
			if (!l.hover) continue;
			const b = l.block;
			let near = 0;
			if (to && a) {
				// a fast mouse skips letters between frames, so measure from its path
				const dx = to.x - a.x;
				const dy = to.y - a.y;
				const s = clamp(((b.x - a.x) * dx + (b.y - a.y) * dy) / (dx * dx + dy * dy || 1));
				const gapX = Math.max(0, Math.abs(b.x - a.x - dx * s) - b.w / 2);
				const gapY = Math.max(0, Math.abs(b.y - a.y - dy * s) - b.h / 2);
				near = RANGE ? 1 - smooth(0, (RANGE / 100) * HEIGHT * TYPE * b.scale, Math.hypot(gapX, gapY)) : 0;
			}
			// a letter that was touched gets all the way there before it turns back
			const goal = Math.max(near, l.goal);
			l.heat = l.heat < goal ? Math.min(goal, l.heat + dt / HEAT_UP) : Math.max(near, l.heat - dt / COOL_DOWN);
			l.goal = l.heat >= goal ? near : goal;
		}
	};
	const show = (l: Letter) => {
		const q = clamp((swapped(l) - TEXT_LAG) / (BLUR_OUT - TEXT_LAG));
		if (q === l.shown) return;
		l.shown = q;
		// blur and rise run on one curve, so they settle together
		const away = (1 - q) ** 2;
		const blur = away * TEXT_BLUR * HEIGHT * l.block.scale * TYPE;
		l.el.style.transform = q >= 1 ? "" : `translateY(${(away * RISE).toFixed(4)}em)`;
		l.el.style.opacity = q >= 1 ? "" : String(smooth(0, 0.7, q));
		l.el.style.filter = q <= 0 || blur < 0.1 ? "" : `blur(${blur.toFixed(2)}px)`;
	};
	const pose = (l: Letter): Pose | null => {
		const age = time - l.born;
		const q = swapped(l) / BLUR_OUT;
		if (age <= 0 || q >= 1) return null;
		const { x, w, scale } = l.block;
		const landing = clamp(age / BRUSH_IN);
		const out = smooth(0, 1, q);
		const x0 = x - w / 2;
		const x1 = x0 + w * easeOut(landing);
		if (x1 - x0 < 0.5) return null;
		const streak = STREAK * scale;
		return {
			x0,
			x1,
			wet: Math.max(0, 1 - age / DRYING, l.heat * 0.5),
			ink: Math.min(1, landing / 0.4) * (1 - smooth(0.15, 1, q)),
			right: Math.max(streak * (1 - landing) ** 2, streak * 0.4 * out), // blurred along its travel as it lands
			left: streak * 0.4 * out,
			glow: GLOW_REST + (GLOW - GLOW_REST) * (1 - landing),
			soft: DISSOLVE * scale * out,
		};
	};

	const frame = (now: number) => {
		const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
		last = now;
		time += dt;
		if (paint.lost()) time = 1e6; // the graphics card let go: just show the text
		warm(dt);
		const items = [];
		for (const l of letters) {
			show(l);
			const p = pose(l);
			if (p) items.push({ block: l.block, pose: p });
		}
		paint.draw(time, items);
		const busy = letters.some((l) => l.shown < 1 || l.heat > 0 || l.goal > 0);
		if (busy) raf = requestAnimationFrame(frame);
		else {
			raf = last = 0;
			canvas.style.visibility = "hidden"; // nothing painted: nothing for the nav's glass to pick up
		}
	};
	const wake = () => {
		if (raf || !started) return;
		canvas.style.visibility = "";
		raf = requestAnimationFrame(frame);
	};

	addEventListener("pointermove", (e) => {
		if (e.pointerType === "touch") return;
		const r = root.getBoundingClientRect();
		const near = e.clientX > r.left - PAD && e.clientX < r.right + PAD && e.clientY > r.top - PAD && e.clientY < r.bottom + PAD;
		mouse = near ? { x: e.clientX, y: e.clientY } : null;
		if (near) wake();
		else from = null;
	}, { passive: true });
	document.documentElement.addEventListener("pointerleave", () => (mouse = null));
	new ResizeObserver(() => {
		measure();
		wake();
	}).observe(root);

	for (const l of letters) show(l);
	if (started) return;
	const seen = new IntersectionObserver(([first]) => {
		if (!first.isIntersecting) return;
		seen.disconnect();
		started = true;
		wake();
	}, { threshold: 0.3 });
	seen.observe(root);
}
