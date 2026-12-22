// A globe drawn from dots, no map outline. Dot clusters are where money comes from.
// Bigger dot = more money. Strong dots = open mismatches: clear cases and they fade back.
// Only one route is in colour at a time, so the globe never outshouts the comparison below it.
import { ROUTES } from "./data.js";
import { T } from "./motion.js";

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const HOME = { lon: 12, lat: 4 }; // default view: every route's start is on the near side

const INDIA = [[19.1, 72.9], [28.6, 77.2], [13, 77.6], [17.4, 78.5], [22.6, 88.4]];
const PLACES = {
	ae: { hubs: [[25.2, 55.3], [24.5, 54.4], [25.3, 51.5]], spread: 4.5, dots: 46, view: { lon: 58, lat: 0 }, label: [-34, -24] },
	us: { hubs: [[40.7, -74], [41.9, -87.6], [33.7, -84.4], [42.4, -71]], spread: 6, dots: 60, view: { lon: -6, lat: 12 }, label: [6, -26] },
	gb: { hubs: [[51.5, -0.1], [53.5, -2.2], [55.9, -4]], spread: 3, dots: 34, view: { lon: 36, lat: 14 }, label: [0, -24] },
	sg: { hubs: [[1.35, 103.8]], spread: 3, dots: 12, view: { lon: 84, lat: -16 }, label: [0, -28] },
	de: { hubs: [[50.1, 8.7], [52.5, 13.4], [48.1, 11.6]], spread: 2.5, dots: 14, view: { lon: 40, lat: 12 }, label: [78, -4] },
};
// quiet background towns, only there so the sphere reads as a world
const TOWNS = [[48.9, 2.4], [40.4, -3.7], [41.9, 12.5], [59.3, 18], [55.7, 37.6], [41, 29], [30, 31.2], [6.5, 3.4], [-1.3, 36.8], [-26.2, 28], [33.6, -7.6], [9, 38.7], [14.7, -17.4], [5.6, -0.2], [35.7, 51.4], [24.7, 46.7], [41.3, 69.2], [51.1, 71.4], [23.8, 90.4], [13.8, 100.5], [39.9, 116.4], [31.2, 121.5], [22.3, 114.2], [35.7, 139.7], [37.6, 127], [-6.2, 106.8], [-23.5, -46.6], [-34.6, -58.4], [4.7, -74], [19.4, -99.1], [45.5, -73.6], [43.7, -79.4], [64.1, -21.9], [60.2, 24.9], [50, 14.4], [38, 23.7], [6.9, 79.9]];

let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd());
const vec = (lat, lon) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const near = ([lat, lon], s) => vec(lat + gauss() * s, lon + (gauss() * s) / Math.cos(lat * RAD));

function makeDots() {
	const dots = [];
	for (let i = 0; i < 700; i++) { const z = 1 - (2 * (i + 0.5)) / 700; dots.push({ p: vec(Math.asin(z) / RAD, (i * 137.508) % 360), r: 0.5 + rnd() * 0.5, a: 0.3 }); }
	for (const t of TOWNS) for (let k = 0; k < 7; k++) dots.push({ p: near(t, 3), r: 0.8 + rnd() ** 3 * 2.4, a: 0.5 });
	for (const t of INDIA) for (let k = 0; k < 7; k++) dots.push({ p: near(t, 1.8), r: 1.2 + rnd() ** 2 * 3, a: 0.95 });
	for (const r of ROUTES) {
		const P = PLACES[r.id];
		for (let k = 0; k < P.dots; k++) dots.push({ p: near(P.hubs[k % P.hubs.length], P.spread), r: 1.3 + rnd() ** 2.2 * (3 + r.share / 9), route: r.id, rank: (k + 0.5) / P.dots, mix: 0 });
	}
	return dots;
}
// points along the shortest path between two places, lifted a little off the surface
function arc(a, b) {
	const w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]), n = Math.max(8, Math.round(w / (1.6 * RAD)));
	return Array.from({ length: n + 1 }, (_, i) => {
		const t = i / n, s1 = Math.sin((1 - t) * w) / Math.sin(w), s2 = Math.sin(t * w) / Math.sin(w), up = 1 + 0.32 * w * t * (1 - t);
		return a.map((v, k) => (v * s1 + b[k] * s2) * up);
	});
}

export function mountGlobe(root, { onRoute, start: first }) { // start: open cases per route at the beginning = every dot strong
	const canvas = root.querySelector("canvas"), g = canvas.getContext("2d"), chips = root.querySelector("[data-chips]");
	const css = getComputedStyle(document.documentElement), v = (n) => css.getPropertyValue(n).trim();
	const ink = v("--globe-dot"), india = v("--globe-home"), strong = v("--globe-open"), ball = v("--globe-ball");
	const colour = Object.fromEntries(ROUTES.map((r) => [r.id, v(`--c-${r.id}`)]));
	const still = matchMedia("(prefers-reduced-motion: reduce)");
	const dots = makeDots(), dest = vec(...INDIA[0]);
	const arcs = Object.fromEntries(ROUTES.map((r) => [r.id, arc(vec(...PLACES[r.id].hubs[0]), dest)]));
	const glow = Object.fromEntries(ROUTES.map((r) => [r.id, 0])); // 0 neutral, 1 in its own colour
	const view = { ...HOME };
	let open = {}, route = null, lit = null, W = 0, H = 0, R = 0, frame = 0, last = 0;

	chips.innerHTML = ROUTES.map((r) => `<button type="button" data-route="${r.id}" data-key="g-${r.id}" tabindex="-1"><i class="c-${r.id}"></i>${r.short ?? r.from} <b></b></button>`).join("") + `<span class="home">India</span>`;
	const chip = Object.fromEntries(ROUTES.map((r) => [r.id, chips.querySelector(`[data-route=${r.id}]`)]));
	const home = chips.querySelector(".home");

	let c0, s0, cl, sl;
	const project = ([x, y, z]) => { const f = x * cl + y * sl; return [W / 2 + (y * cl - x * sl) * R, H + 12 - (c0 * z - s0 * f) * R, s0 * z + c0 * f]; };
	const target = (d) => (open[d.route] && d.rank < Math.max(0.08, open[d.route] / first[d.route]) ? 1 : 0);

	function paint(now) {
		frame = 0;
		// time-based easing: same speed on 60 and 165 Hz, and a new route can interrupt the turn at any point
		const k = still.matches ? 1 : 1 - Math.exp(-Math.min(70, Math.max(1, now - last)) / (T.turn / 4));
		last = now;
		const goal = route ? PLACES[route].view : HOME;
		view.lon += (goal.lon - view.lon) * k; view.lat += (goal.lat - view.lat) * k;
		let busy = Math.abs(goal.lon - view.lon) + Math.abs(goal.lat - view.lat) > 0.02;
		for (const id in glow) { const t = id === lit ? 1 : 0; glow[id] += (t - glow[id]) * Math.min(1, k * 2); if (Math.abs(t - glow[id]) > 0.01) busy = true; else glow[id] = t; }
		const size = Math.max(0.72, Math.min(1, R / 248)); // smaller globe, smaller dots
		c0 = Math.cos(view.lat * RAD); s0 = Math.sin(view.lat * RAD); cl = Math.cos(view.lon * RAD); sl = Math.sin(view.lon * RAD);
		const put = (x, y, r, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
		g.clearRect(0, 0, W, H);
		put(W / 2, H + 12, R, ball, 1);
		for (const d of dots) {
			if (d.route) { const t = target(d); d.mix += (t - d.mix) * k; if (Math.abs(t - d.mix) > 0.01) busy = true; else d.mix = t; }
			const [x, y, z] = project(d.p);
			if (z < 0.02 || y > H + 8) continue;
			const depth = 0.35 + 0.65 * Math.min(1, z * 1.6), r = d.r * size * (0.6 + 0.4 * z);
			if (!d.route) { put(x, y, r, d.a > 0.9 ? india : ink, d.a * depth); continue; }
			const L = glow[d.route];
			if (d.mix < 1) put(x, y, r, ink, 0.55 * depth * (1 - d.mix));
			if (d.mix > 0 && L < 1) put(x, y, r, strong, 0.8 * depth * d.mix * (1 - L));
			if (d.mix > 0 && L > 0) put(x, y, r, colour[d.route], 0.92 * depth * d.mix * L);
		}
		for (const r of ROUTES) {
			const L = glow[r.id], a = Math.max(open[r.id] ? 0.22 : 0, L);
			if (a) for (const p of arcs[r.id]) { const [x, y, z] = project(p); if (z > -0.05) put(x, y, 0.9 + 0.3 * L, L > 0.5 ? colour[r.id] : ink, a); }
		}
		const place = (el, p, [dx, dy], show) => {
			const [x, y, z] = project(p), on = show && z > 0.03 && y < H - 8;
			el.style.visibility = on ? "visible" : "hidden";
			if (!on) return;
			const w = el.offsetWidth / 2 + 4;
			el.style.transform = `translate(${Math.min(W - w, Math.max(w, x + dx)).toFixed(1)}px, ${Math.max(18, y + dy).toFixed(1)}px) translate(-50%, -50%)`;
		};
		for (const r of ROUTES) place(chip[r.id], vec(...PLACES[r.id].hubs[0]), PLACES[r.id].label, lit === r.id || (!route && open[r.id] > 0));
		place(home, dest, [34, 8], true);
		if (busy) wake(); // stops completely once everything has settled
	}
	function wake() { if (!frame) frame = requestAnimationFrame(paint); }

	new ResizeObserver(() => {
		const k = Math.min(2, devicePixelRatio || 1);
		W = canvas.clientWidth; H = canvas.clientHeight; R = H - 2;
		if (!W) return;
		canvas.width = W * k; canvas.height = H * k; g.setTransform(k, 0, 0, k, 0, 0);
		wake();
	}).observe(canvas);

	canvas.addEventListener("click", (e) => {
		const b = canvas.getBoundingClientRect(), mx = ((e.clientX - b.left) / b.width) * W, my = ((e.clientY - b.top) / b.height) * H;
		let best = null, reach = 14; // px of slack around a dot
		for (const d of dots) { if (!d.route) continue; const [x, y, z] = project(d.p), q = Math.hypot(x - mx, y - my); if (z > 0 && q < reach) { reach = q; best = d.route; } }
		if (best) onRoute(best);
	});

	return {
		update(next) {
			({ open, route, lit } = next);
			for (const r of ROUTES) { chip[r.id].querySelector("b").textContent = open[r.id] ? open[r.id] : ""; chip[r.id].classList.toggle("lit", lit === r.id); }
			if (!frame) last = performance.now();
			wake();
		},
	};
}
