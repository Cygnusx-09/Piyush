// Sliders for the /lab "Lab." dots: breath, tremble, dot size, spacing. Localhost only (HERO_PANEL in dev-panels.ts);
// never in the built site. What you set is kept in this browser (localStorage) until Reset. The site itself only changes
// when the numbers in lab-hero.ts do: "Copy numbers" gives the lines to paste there.
import { BREATH, CARD, HERO, SHAPE, SPACE, STIPPLE, WAVE } from "./lab-hero";

const KEY = "lab-hero";
type Row = { obj: Record<string, number>; key: string; label: string; min: number; max: number; step: number; rebuild?: boolean };
const Wv = WAVE as unknown as Record<string, number>;
const Sh = SHAPE as unknown as Record<string, number>;
const Sp = SPACE as unknown as Record<string, number>, Cd = CARD as unknown as Record<string, number>;
const B = BREATH as unknown as Record<string, number>, H = HERO as unknown as Record<string, number>, S = STIPPLE as unknown as Record<string, number>;
const ROWS: [string, Row[]][] = [
	["3D: dots in space", [
		{ obj: Sp, key: "follow", label: "Follow cursor (0 off, 1 on)", min: 0, max: 1, step: 1 },
		{ obj: Sp, key: "tilt", label: "Turn toward cursor (°)", min: 0, max: 70, step: 1 },
		{ obj: Sp, key: "thickness", label: "Depth of the dots (px)", min: 0, max: 300, step: 5 },
		{ obj: Sp, key: "perspective", label: "Eye distance (px)", min: 200, max: 3000, step: 50 },
		{ obj: Sp, key: "spin", label: "Auto turn (°/s)", min: -60, max: 60, step: 1 },
		{ obj: Sp, key: "waveDepth", label: "Wave: up-down ↔ in-out", min: 0, max: 1, step: 0.05 },
		{ obj: Sp, key: "ease", label: "Follow speed", min: 0.01, max: 0.3, step: 0.01 },
	]],
	["Shape", [
		{ obj: Sh, key: "skewX", label: "Skew sideways (°)", min: -45, max: 45, step: 1 },
		{ obj: Sh, key: "skewY", label: "Skew up/down (°)", min: -45, max: 45, step: 1 },
		{ obj: Sh, key: "scaleX", label: "Stretch wide", min: 0.3, max: 2, step: 0.05 },
		{ obj: Sh, key: "scaleY", label: "Stretch tall", min: 0.3, max: 2, step: 0.05 },
		{ obj: Sh, key: "roll", label: "Rotate flat (°)", min: -180, max: 180, step: 1 },
		{ obj: Sh, key: "turnX", label: "Tilt back/forward (°)", min: -80, max: 80, step: 1 },
		{ obj: Sh, key: "turnY", label: "Turn left/right (°)", min: -80, max: 80, step: 1 },
	]],
	["3D: card tilt", [
		{ obj: Cd, key: "tilt", label: "Card tilt (°)", min: 0, max: 30, step: 0.5 },
		{ obj: Cd, key: "perspective", label: "Eye distance (px)", min: 300, max: 3000, step: 50 },
	]],
	["Wave", [
		{ obj: Wv, key: "amp", label: "Height (px)", min: 0, max: 10, step: 0.25 },
		{ obj: Wv, key: "length", label: "Crest to crest (px)", min: 20, max: 500, step: 5 },
		{ obj: Wv, key: "seconds", label: "One crest (s)", min: 0.5, max: 8, step: 0.1 },
		{ obj: Wv, key: "swell", label: "Dot swell on crest", min: 0, max: 1.5, step: 0.05 },
		{ obj: Wv, key: "ripple", label: "Across ↔ ripple from centre", min: 0, max: 1, step: 1 },
	]],
	["Breath", [
		{ obj: B, key: "depth", label: "Depth (word grows)", min: 0, max: 0.12, step: 0.005 },
		{ obj: B, key: "seconds", label: "One breath (s)", min: 1, max: 14, step: 0.5 },
		{ obj: B, key: "swell", label: "Dot swell", min: 0, max: 1, step: 0.05 },
	]],
	["Cursor", [
		{ obj: H, key: "maxSpeed", label: "Speed (px/frame)", min: 1, max: 20, step: 0.5 },
		{ obj: H, key: "maxForce", label: "Steering", min: 0.05, max: 1, step: 0.05 },
		{ obj: H, key: "mouseRadius", label: "Reach (px)", min: 10, max: 120, step: 1 },
	]],
	["Dots", [
		{ obj: H, key: "vibrate", label: "Tremble", min: 0, max: 1.5, step: 0.05 },
		{ obj: S, key: "dot", label: "Dot size (px)", min: 1, max: 5, step: 0.1 },
		{ obj: S, key: "spacing", label: "Spacing (px)", min: 1.5, max: 6, step: 0.1, rebuild: true },
	]],
];
const ALL = ROWS.flatMap(([, r]) => r);
const id = (r: Row) => `${r.obj === Sh ? "sh" : r.obj === Sp ? "sp" : r.obj === Cd ? "c" : r.obj === Wv ? "w" : r.obj === B ? "b" : r.obj === H ? "h" : "s"}.${r.key}`;

export function heroPanel(rebuild: () => void) {
	const start = Object.fromEntries(ALL.map((r) => [id(r), r.obj[r.key]]));
	let set: Record<string, number> = {};
	try {
		set = JSON.parse(localStorage.getItem(KEY) ?? "{}");
	} catch {}

	const box = document.createElement("details");
	box.id = "hero-panel";
	box.open = true;
	box.dataset.lenisPrevent = "";
	box.innerHTML = `
		<style>
			#hero-panel { position: fixed; left: 16px; bottom: 16px; z-index: 1000; box-sizing: border-box; width: 248px; max-height: calc(100vh - 110px); overflow: auto;
				padding: 12px 16px; border-radius: 16px; background: #fff; color: #111; font: 500 14px/1.3 "Google Sans Flex", system-ui, sans-serif; box-shadow: 0 0 0 1px rgb(0 0 0 / .1), 0 8px 30px rgb(0 0 0 / .14); }
			#hero-panel:not([open]) { width: auto; }
			#hero-panel h3 { margin: 12px 0 0; padding-top: 10px; border-top: 1px solid #e6e6e6; font: inherit; font-weight: 600; }
			#hero-panel summary { display: flex; align-items: center; gap: 8px; margin: -4px -6px; padding: 4px 6px; border-radius: 8px; cursor: grab; font-weight: 600; touch-action: none; user-select: none; list-style: none; }
			#hero-panel summary::-webkit-details-marker { display: none; }
			#hero-panel summary::before { content: ""; width: 10px; height: 14px; opacity: .45; background: radial-gradient(circle, #111 1.2px, transparent 1.4px) 0 0 / 5px 5px; } /* grip */
			#hero-panel summary:hover { background: #f3f3f3; }
			#hero-panel.dragging summary { cursor: grabbing; }
			#hero-panel:not([open]) { padding: 8px 12px; border-radius: 999px; }
			#hero-panel label { display: grid; grid-template-columns: 1fr auto; row-gap: 2px; margin-top: 10px; }
			#hero-panel output { color: #595959; font-variant-numeric: tabular-nums; }
			#hero-panel input { grid-column: 1 / -1; width: 100%; height: 20px; margin: 0; accent-color: #111; cursor: pointer; }
			#hero-panel div { display: flex; gap: 6px; margin-top: 12px; }
			#hero-panel button { flex: 1; padding: 8px 4px; border: 0; border-radius: 8px; background: #efefef; color: inherit; font: inherit; cursor: pointer; }
			#hero-panel button:hover { background: #e2e2e2; }
			#hero-panel :focus-visible { outline: 2px solid #111; outline-offset: 2px; }
		</style>
		<summary>Lab. dots</summary>
		${ROWS.map(([title, rows]) => `<h3>${title}</h3>${rows.map((r) => `<label>${r.label}<output data-out="${id(r)}"></output><input type="range" data-id="${id(r)}" min="${r.min}" max="${r.max}" step="${r.step}"></label>`).join("")}`).join("")}
		<div><button type="button" data-reset>Reset</button><button type="button" data-copy>Copy numbers</button></div>`;
	document.body.append(box);
	floating(box);

	const apply = (redo: boolean) => {
		for (const r of ALL) {
			const v = set[id(r)] ?? start[id(r)];
			r.obj[r.key] = v;
			box.querySelector<HTMLInputElement>(`[data-id="${id(r)}"]`)!.value = String(v);
			box.querySelector(`[data-out="${id(r)}"]`)!.textContent = String(v);
		}
		if (redo) rebuild();
	};
	box.addEventListener("input", (e) => {
		const el = e.target as HTMLInputElement;
		const r = ALL.find((x) => id(x) === el.dataset.id);
		if (!r) return;
		set[id(r)] = Number(el.value);
		localStorage.setItem(KEY, JSON.stringify(set));
		apply(!!r.rebuild);
	});
	box.addEventListener("click", async (e) => {
		const el = (e.target as Element).closest<HTMLElement>("button");
		if (!el) return;
		if ("reset" in el.dataset) {
			set = {};
			localStorage.removeItem(KEY);
			apply(true);
		}
		if ("copy" in el.dataset) {
			const line = (o: Record<string, number>) => ALL.filter((r) => r.obj === o).map((r) => `${r.key}: ${o[r.key]}`).join(", ");
			const text = `SHAPE: ${line(Sh)}\nSPACE: ${line(Sp)}\nCARD: ${line(Cd)}\nWAVE: ${line(Wv)}\nBREATH: ${line(B)}\nHERO: ${line(H)}\nSTIPPLE: ${line(S)}`;
			const ok = await navigator.clipboard.writeText(text).then(() => true, () => false);
			if (!ok) prompt("Copy these numbers", text);
			el.textContent = "Copied";
			setTimeout(() => (el.textContent = "Copy numbers"), 1200);
		}
	});
	apply(Object.keys(set).some((k) => ALL.find((r) => id(r) === k)?.rebuild));
}

// A floating menu: drag it by its title anywhere on the screen (it stays where you leave it, in this browser), and a
// click on the title folds it into a small pill. A drag doesn't count as a click, so it never folds by accident.
const POS_KEY = "lab-hero-panel-pos";
function floating(box: HTMLDetailsElement) {
	const head = box.querySelector("summary")!;
	const place = (x: number, y: number) => {
		const r = box.getBoundingClientRect();
		x = Math.min(Math.max(8, x), innerWidth - r.width - 8); // always on screen
		y = Math.min(Math.max(8, y), innerHeight - r.height - 8);
		Object.assign(box.style, { left: x + "px", top: y + "px", bottom: "auto" });
		return { x, y };
	};
	try {
		const p = JSON.parse(localStorage.getItem(POS_KEY) ?? "null");
		if (p) requestAnimationFrame(() => place(p.x, p.y));
	} catch {}
	let from: { x: number; y: number; left: number; top: number } | null = null;
	let moved = false;
	head.addEventListener("pointerdown", (e) => {
		if (e.button !== 0) return;
		const r = box.getBoundingClientRect();
		from = { x: e.clientX, y: e.clientY, left: r.left, top: r.top };
		moved = false;
		head.setPointerCapture(e.pointerId);
	});
	head.addEventListener("pointermove", (e) => {
		if (!from) return;
		const dx = e.clientX - from.x, dy = e.clientY - from.y;
		if (!moved && Math.hypot(dx, dy) < 4) return; // a few px of wobble is still a click
		moved = true;
		box.classList.add("dragging");
		place(from.left + dx, from.top + dy);
	});
	const drop = () => {
		if (!from) return;
		from = null;
		box.classList.remove("dragging");
		if (moved) {
			const r = box.getBoundingClientRect();
			localStorage.setItem(POS_KEY, JSON.stringify({ x: r.left, y: r.top }));
		}
	};
	head.addEventListener("pointerup", drop);
	head.addEventListener("pointercancel", drop);
	head.addEventListener("click", (e) => moved && e.preventDefault()); // that was a drag: don't fold
	addEventListener("resize", () => {
		const r = box.getBoundingClientRect();
		place(r.left, r.top);
	});
}
