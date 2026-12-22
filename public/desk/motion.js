// Every timing in one place. Tune by eye with the sliders (T), then copy the numbers you like into DEFAULTS.
export const DEFAULTS = {
	load: 2400, // whole loading sequence
	line: 250, // the three records sliding into line
	drain: 450, // accepted dots leaving the chart
	rows: 260, // list rows closing the gap
	turn: 520, // globe turning to a route
};
export const NAMES = { load: "Loading sequence", line: "Records line up", drain: "Dots drain", rows: "Rows close up", turn: "Globe turn" };
export const LIMITS = { load: [800, 6000], line: [0, 800], drain: [0, 1200], rows: [0, 800], turn: [100, 1600] };
const OUT = "cubic-bezier(.2,.8,.2,1)"; // fast start, soft landing

const KEY = "reconciliation-desk:motion:v1";
export const T = { ...DEFAULTS };
function read() {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
		for (const k in DEFAULTS) T[k] = Number.isFinite(saved[k]) ? Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], saved[k])) : DEFAULTS[k];
	} catch { /* storage off or damaged: defaults */ }
}
read();
export function setTiming(k, v) { T[k] = v; store(); }
export function resetTimings() { Object.assign(T, DEFAULTS); store(); }
function store() { try { localStorage.setItem(KEY, JSON.stringify(T)); } catch { /* not saved */ } }
// a slider moved in the light screen also changes the dark one beside it
export const onTimings = (fn) => addEventListener("storage", (e) => { if (e.key === KEY) { read(); fn(); } });

const calm = matchMedia("(prefers-reduced-motion: reduce)");
export const still = () => calm.matches;
const play = (el, frames, opts) => el.animate(frames, { easing: OUT, fill: "backwards", ...opts });

/* ---------- a case was picked: its three records slide into line, then the odd one is marked ---------- */
export function lineUp(detail) {
	if (still() || !T.line) return;
	const from = [-12, 9, 16]; // px each record starts out of line
	for (const tr of detail.querySelectorAll("tbody tr")) for (let i = 0; i < 3; i++) {
		const cell = tr.children[i + 1];
		play(cell.firstElementChild, [{ transform: `translateY(${from[i]}px)`, opacity: 0.25 }, { transform: "none", opacity: 1 }], { duration: T.line, delay: i * T.line * 0.12 });
		if (cell.classList.contains("x")) play(cell, [{ backgroundColor: "transparent" }, {}], { duration: T.line * 0.8, delay: T.line * 0.8 });
	}
}

/* ---------- list rows: note where they are, change the list, then move them from the old place to the new ---------- */
// Positions are read mid-flight too, so a second action carries on from wherever the rows are right now.
export function noteRows(box) {
	const view = box.getBoundingClientRect(), at = new Map();
	for (const el of box.querySelectorAll("[data-flip]")) {
		const r = el.getBoundingClientRect();
		at.set(el.dataset.flip, { top: r.top, seen: r.bottom > view.top && r.top < view.bottom, el });
	}
	return at;
}
export function moveRows(box, before) {
	const card = box.parentElement;
	card.querySelector(".ghosts")?.remove();
	if (still() || !T.rows) return;
	const view = box.getBoundingClientRect(), base = card.getBoundingClientRect(), after = new Set();
	for (const el of box.querySelectorAll("[data-flip]")) {
		const key = el.dataset.flip, was = before.get(key), r = el.getBoundingClientRect();
		after.add(key);
		const seen = r.bottom > view.top && r.top < view.bottom;
		if (!was) { if (seen) play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: T.rows }); continue; }
		const dy = was.top - r.top;
		if (Math.abs(dy) > 0.5 && (seen || was.seen)) play(el, [{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: T.rows });
	}
	const ghosts = document.createElement("div");
	ghosts.className = "ghosts";
	ghosts.setAttribute("aria-hidden", "true");
	ghosts.inert = true;
	for (const [key, was] of before) {
		if (after.has(key) || !was.seen) continue;
		const g = was.el.cloneNode(true);
		g.removeAttribute("data-flip"); g.removeAttribute("data-case"); g.removeAttribute("data-key");
		g.style.top = `${was.top - base.top}px`;
		ghosts.append(g);
	}
	if (!ghosts.childElementCount) return;
	card.append(ghosts);
	play(ghosts, [{ opacity: 1 }, { opacity: 0 }], { duration: T.rows * 0.7, fill: "both" }).onfinish = () => ghosts.remove();
}

/* ---------- dots: accepted ones fall out of the chart, undo brings them back up ---------- */
export function noteDots(detail) {
	const box = detail.querySelector(".dots");
	if (!box) return null;
	const d = detail.getBoundingClientRect(), r = box.getBoundingClientRect();
	const copy = box.cloneNode(true);
	copy.querySelectorAll(".odd").forEach((o) => o.remove());
	Object.assign(copy.style, { position: "absolute", margin: 0, left: `${r.left - d.left}px`, top: `${r.top - d.top + detail.scrollTop}px`, width: `${r.width}px`, borderColor: "transparent", pointerEvents: "none" });
	copy.setAttribute("aria-hidden", "true");
	copy.dataset.leaving = "";
	return copy;
}
const fall = [{ transform: "none", opacity: 1 }, { transform: "translateY(26px)", opacity: 0 }];
const wait = (dot) => (parseFloat(dot.style.bottom) / 96) * T.drain * 0.55; // the bottom row goes first
export function drainDots(detail, copy) {
	if (!copy || still() || !T.drain) return;
	detail.append(copy);
	const all = [...copy.children].map((d) => play(d, fall, { duration: T.drain * 0.45, delay: wait(d), fill: "both", easing: "cubic-bezier(.5,0,.9,.6)" }).finished);
	Promise.allSettled(all).then(() => copy.remove());
}
export function refillDots(detail) {
	if (still() || !T.drain) return;
	for (const d of detail.querySelectorAll(".dot:not(.odd)")) play(d, [...fall].reverse(), { duration: T.drain * 0.45, delay: T.drain * 0.55 - wait(d) });
}

export function bump(el) { if (el && !still()) play(el, [{ scale: 1.35 }, { scale: 1 }], { duration: 320 }); }
export function arrive(rows) {
	if (still()) return;
	rows.forEach((el, i) => play(el, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: Math.min(i, 12) * 24 }));
}

/* ---------- loading: a plain timeline from 0 to 1, so it can be skipped or replayed at any moment ---------- */
export function timeline(ms, step, done) {
	const t0 = performance.now();
	let frame = requestAnimationFrame(function tick(now) {
		const p = Math.min(1, Math.max(0, (now - t0) / ms));
		step(p);
		if (p < 1) frame = requestAnimationFrame(tick); else done();
	});
	return () => cancelAnimationFrame(frame);
}
