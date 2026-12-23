// Sliders for the nav's glass. Localhost only (nav-glass.tsx loads it behind import.meta.env.DEV).
// On Home it also has the project cards' soft edges (--edge-* in styles/home.css).
// What you set is kept in this browser (localStorage) until Reset; the site itself only changes when GLASS in nav-glass.tsx does.
import type { Glass } from "./nav-glass";

type Slider = [keyof Glass, string, number, number, number]; // key, label, min, max, step
const PILL: Slider[] = [
	["pillWhite", "Black to white", 0, 1, 0.01],
	["pillSolid", "Solid", 0, 1, 0.01],
	["pillShine", "Shine", 0, 2, 0.05],
	["pillInner", "Inner shade", 0, 2, 0.05],
	["pillEdge", "Edge line", 0, 2, 0.05],
	["pillShadow", "Shadow", 0, 2, 0.05],
];
const BAR: Slider[] = [
	["tint", "White", 0, 1, 0.01],
	["frost", "Frost", 0, 12, 0.5],
	["bend", "Edge bend", 0, 5, 0.1],
	["depth", "Bend depth", 0.2, 3, 0.1],
	["rainbow", "Rainbow", 0, 0.6, 0.01],
	["shine", "Shine", 0, 2, 0.05],
	["edge", "Edge line", 0, 2, 0.05],
	["shadow", "Shadow", 0, 2, 0.05],
];
// dark pages (data-glass-dark, /lab): the bar's own numbers (GLASS_DARK.bar in nav-glass.tsx), kept under their own key
const BAR_DARK: Slider[] = [
	["tint", "Black", 0, 1, 0.01],
	["line", "Rim line", 0, 1, 0.01],
	["lineWidth", "Rim line width (px)", 0, 2, 0.05],
	...BAR.slice(1),
];
// dark pages: the Play pill's own numbers (GLASS_DARK.pill)
const PILL_DARK: Slider[] = [
	["pTint", "Black", 0, 1, 0.01],
	["pFrost", "Frost", 0, 12, 0.5],
	["pBend", "Edge bend", 0, 5, 0.1],
	["pDepth", "Bend depth", 0.2, 3, 0.1],
	["pRainbow", "Rainbow", 0, 0.6, 0.01],
	["pShine", "Light", 0, 2, 0.05],
	["pInner", "Inner shade", 0, 2, 0.05],
	["pEdge", "Edge light", 0, 2, 0.05],
	["pShadow", "Shadow", 0, 2, 0.05],
];
const PRESETS: Record<string, Partial<Glass>> = {
	Clear: { pillWhite: 1, pillSolid: 1, pillShine: 1.15, pillInner: 1.15, pillEdge: 1.15, pillShadow: 1 },
	Grey: { pillWhite: 0.88, pillSolid: 1, pillShine: 0.3, pillInner: 0.2, pillEdge: 0.3, pillShadow: 0.2 },
	Black: { pillWhite: 0.09, pillSolid: 1, pillShine: 1.15, pillInner: 1.15, pillEdge: 1.15, pillShadow: 1 },
	Flat: { tint: 0.94, frost: 6, bend: 0, depth: 1, rainbow: 0, shine: 0.2, edge: 0.3, shadow: 0.5 },
	Soft: { tint: 0.75, frost: 2, bend: 1, depth: 1, rainbow: 0.05, shine: 0.7, edge: 0.7, shadow: 0.7 },
	Glassy: { tint: 0.5, frost: 0, bend: 2, depth: 1.5, rainbow: 0.25, shine: 1, edge: 1, shadow: 1 },
};

const group = (title: string, presets: string[], sliders: Slider[], open: boolean) => `
	<details class="group"${open ? " open" : ""}>
		<summary>${title}</summary>
		<div>${presets.map((p) => `<button type="button" data-preset="${p}">${p}</button>`).join("")}</div>
		${sliders.map(([k, label, min, max, step]) => `<label>${label}<output data-out="${k}"></output><input type="range" data-key="${k}" min="${min}" max="${max}" step="${step}"></label>`).join("")}
	</details>`;

// Project cards: CSS values on the page, kept apart from the glass numbers
const EDGE_KEY = "card-edges";
type Edge = { fade: number; blur: number; band: number };
const EDGE: [keyof Edge, string, number, number, number][] = [
	["blur", "Blur (px)", 0, 30, 1],
	["fade", "Fade width (px)", 0, 80, 1],
	["band", "Blur band", 1, 4, 0.1],
];
const EDGE_PRESETS: Record<string, Partial<Edge>> = { Off: { fade: 0, blur: 0 }, Light: { blur: 6, band: 1.6 }, Dreamy: { blur: 20, band: 3 } };

function cardEdges(box: HTMLElement) {
	if (!document.querySelector(".thumb")) return; // Home only
	const root = document.documentElement;
	// what the page uses now (the fade is a clamp() that follows the screen width)
	const probe = document.createElement("div");
	probe.style.cssText = "position:absolute;visibility:hidden;width:var(--edge-fade);height:var(--edge-blur)";
	document.body.append(probe);
	const start: Edge = { fade: Math.round(probe.offsetWidth), blur: Math.round(probe.offsetHeight), band: Number(getComputedStyle(root).getPropertyValue("--edge-band")) || 2 };
	probe.remove();
	let set: Partial<Edge> = {};
	try {
		set = JSON.parse(localStorage.getItem(EDGE_KEY) ?? "{}");
	} catch {}
	const now = () => ({ ...start, ...set });

	const g = document.createElement("details");
	g.className = "group";
	g.open = true;
	g.innerHTML = `<summary>Card edges</summary>
		<div>${Object.keys(EDGE_PRESETS).map((p) => `<button type="button" data-edge-preset="${p}">${p}</button>`).join("")}</div>
		${EDGE.map(([k, label, min, max, step]) => `<label>${label}<output data-edge-out="${k}"></output><input type="range" data-edge="${k}" min="${min}" max="${max}" step="${step}"></label>`).join("")}
		<div><button type="button" data-edge-reset>Reset</button><button type="button" data-edge-copy>Copy numbers</button></div>`;
	box.querySelector(":scope > .group")!.before(g);

	const draw = () => {
		const v = now();
		for (const [k] of EDGE) {
			g.querySelector<HTMLInputElement>(`[data-edge="${k}"]`)!.value = String(v[k]);
			g.querySelector(`[data-edge-out="${k}"]`)!.textContent = String(v[k]);
		}
		// only what you moved overrides the page; Reset hands it back to home.css
		const css: Record<keyof Edge, string> = { fade: "--edge-fade", blur: "--edge-blur", band: "--edge-band" };
		for (const k of Object.keys(css) as (keyof Edge)[]) {
			if (k in set) root.style.setProperty(css[k], k === "band" ? String(set[k]) : `${set[k]}px`);
			else root.style.removeProperty(css[k]);
		}
	};
	const change = (to: Partial<Edge>) => {
		set = { ...set, ...to };
		localStorage.setItem(EDGE_KEY, JSON.stringify(set));
		draw();
	};
	g.addEventListener("input", (e) => {
		const k = (e.target as HTMLElement).dataset.edge as keyof Edge | undefined;
		if (k) change({ [k]: Number((e.target as HTMLInputElement).value) });
	});
	g.addEventListener("click", async (e) => {
		e.stopPropagation(); // the glass group's buttons listen on the whole panel
		const el = (e.target as Element).closest<HTMLElement>("button");
		if (!el) return;
		if (el.dataset.edgePreset) change(EDGE_PRESETS[el.dataset.edgePreset]);
		if ("edgeReset" in el.dataset) {
			set = {};
			localStorage.removeItem(EDGE_KEY);
			draw();
		}
		if ("edgeCopy" in el.dataset) {
			const v = now();
			const text = `--edge-fade: ${v.fade}px; --edge-blur: ${v.blur}px; --edge-band: ${v.band};`;
			const ok = await navigator.clipboard.writeText(text).then(() => true, () => false);
			if (!ok) prompt("Copy these numbers", text);
			el.textContent = "Copied";
			setTimeout(() => (el.textContent = "Copy numbers"), 1200);
		}
	});
	draw();
}

// Bottom mist (Home): the white fade + blur at the bottom of the screen (home.css --mist-*)
const MIST_KEY = "bottom-mist";
type Mist = { h: number; blur: number; white: number };
const MIST: [keyof Mist, string, number, number, number, string, string][] = [
	["blur", "Blur (px)", 0, 30, 1, "--mist-blur", "px"],
	["h", "Height (px)", 0, 400, 4, "--mist-h", "px"],
	["white", "Whiteness", 0, 1, 0.05, "--mist-white", ""],
];
const MIST_PRESETS: Record<string, Partial<Mist>> = { Off: { h: 0 }, Light: { h: 96, blur: 3, white: 0.6 }, Fog: { h: 260, blur: 14, white: 0.95 } };

function bottomMist(box: HTMLElement) {
	if (!document.querySelector(".mist")) return; // Home only
	const root = document.documentElement;
	const probe = document.createElement("div");
	probe.style.cssText = "position:absolute;visibility:hidden;width:var(--mist-h);height:var(--mist-blur)";
	document.body.append(probe);
	const start: Mist = { h: Math.round(probe.offsetWidth), blur: Math.round(probe.offsetHeight), white: Number(getComputedStyle(root).getPropertyValue("--mist-white")) || 0.85 };
	probe.remove();
	let set: Partial<Mist> = {};
	try {
		set = JSON.parse(localStorage.getItem(MIST_KEY) ?? "{}");
	} catch {}
	const now = () => ({ ...start, ...set });

	const g = document.createElement("details");
	g.className = "group";
	g.open = true;
	g.innerHTML = `<summary>Bottom mist</summary>
		<div>${Object.keys(MIST_PRESETS).map((p) => `<button type="button" data-mist-preset="${p}">${p}</button>`).join("")}</div>
		${MIST.map(([k, label, min, max, step]) => `<label>${label}<output data-mist-out="${k}"></output><input type="range" data-mist="${k}" min="${min}" max="${max}" step="${step}"></label>`).join("")}
		<div><button type="button" data-mist-reset>Reset</button><button type="button" data-mist-copy>Copy numbers</button></div>`;
	box.querySelector(":scope > .group")!.before(g);

	const draw = () => {
		const v = now();
		for (const [k, , , , , css, unit] of MIST) {
			g.querySelector<HTMLInputElement>(`[data-mist="${k}"]`)!.value = String(v[k]);
			g.querySelector(`[data-mist-out="${k}"]`)!.textContent = String(v[k]);
			// only what you moved overrides the page; Reset hands it back to home.css
			if (k in set) root.style.setProperty(css, `${set[k]}${unit}`);
			else root.style.removeProperty(css);
		}
	};
	const change = (to: Partial<Mist>) => {
		set = { ...set, ...to };
		localStorage.setItem(MIST_KEY, JSON.stringify(set));
		draw();
	};
	g.addEventListener("input", (e) => {
		const k = (e.target as HTMLElement).dataset.mist as keyof Mist | undefined;
		if (k) change({ [k]: Number((e.target as HTMLInputElement).value) });
	});
	g.addEventListener("click", async (e) => {
		e.stopPropagation(); // the glass group's buttons listen on the whole panel
		const el = (e.target as Element).closest<HTMLElement>("button");
		if (!el) return;
		if (el.dataset.mistPreset) change(MIST_PRESETS[el.dataset.mistPreset]);
		if ("mistReset" in el.dataset) {
			set = {};
			localStorage.removeItem(MIST_KEY);
			draw();
		}
		if ("mistCopy" in el.dataset) {
			const v = now();
			const text = `--mist-h: ${v.h}px; --mist-blur: ${v.blur}px; --mist-white: ${v.white};`;
			const ok = await navigator.clipboard.writeText(text).then(() => true, () => false);
			if (!ok) prompt("Copy these numbers", text);
			el.textContent = "Copied";
			setTimeout(() => (el.textContent = "Copy numbers"), 1200);
		}
	});
	draw();
}

export function glassPanel(start: Glass, apply: (g: Glass) => void, dark = false) {
	const KEY = dark ? "nav-glass-dark" : "nav-glass";
	const bar = dark ? BAR_DARK : BAR;
	const pill = dark ? PILL_DARK : PILL;
	const SLIDERS = [...pill, ...bar];
	let g: Glass = { ...start };
	try {
		g = { ...g, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
	} catch {}

	const box = document.createElement("details");
	box.id = "glass-panel";
	box.open = true;
	box.dataset.lenisPrevent = "";
	box.innerHTML = `
		<style>
			#glass-panel { position: fixed; right: 16px; bottom: 16px; z-index: 1000; box-sizing: border-box; width: 264px; max-width: calc(100vw - 32px); max-height: calc(100vh - 110px); overflow: auto;
				padding: 12px 16px; border-radius: 16px; background: #fff; color: #111; font: 500 14px/1.3 "Google Sans Flex", system-ui, sans-serif; box-shadow: 0 0 0 1px rgb(0 0 0 / .1), 0 8px 30px rgb(0 0 0 / .14); }
			#glass-panel:not([open]) { width: auto; }
			#glass-panel .group { margin-top: 10px; padding-top: 10px; border-top: 1px solid #e6e6e6; }
			#glass-panel summary { cursor: pointer; font-weight: 600; }
			#glass-panel label { display: grid; grid-template-columns: 1fr auto; row-gap: 2px; margin-top: 10px; }
			#glass-panel output { color: #595959; font-variant-numeric: tabular-nums; }
			#glass-panel input { grid-column: 1 / -1; width: 100%; height: 20px; margin: 0; accent-color: #111; cursor: pointer; }
			#glass-panel div { display: flex; gap: 6px; margin-top: 12px; }
			#glass-panel button { flex: 1; padding: 8px 4px; border: 0; border-radius: 8px; background: #efefef; color: inherit; font: inherit; cursor: pointer; }
			#glass-panel button:hover { background: #e2e2e2; }
			#glass-panel :focus-visible { outline: 2px solid #111; outline-offset: 2px; }
		</style>
		<summary>Sliders</summary>
		${dark ? group("Pill (dark page)", [], pill, true) : group("Pill", ["Clear", "Grey", "Black"], pill, true)}
		${group(dark ? "Bar (dark page)" : "Bar and Contact", ["Flat", "Soft", "Glassy"], bar, dark)}
		<div><button type="button" data-reset>Reset</button><button type="button" data-copy>Copy numbers</button></div>`;
	document.body.append(box);
	cardEdges(box);
	bottomMist(box);

	const draw = () => {
		for (const [k] of SLIDERS) {
			box.querySelector<HTMLInputElement>(`[data-key="${k}"]`)!.value = String(g[k]);
			box.querySelector(`[data-out="${k}"]`)!.textContent = String(g[k]);
		}
		apply(g);
	};
	const change = (to: Partial<Glass>) => {
		g = { ...g, ...to };
		localStorage.setItem(KEY, JSON.stringify(g));
		draw();
	};
	box.addEventListener("input", (e) => {
		const el = e.target as HTMLInputElement;
		if (el.dataset.key) change({ [el.dataset.key]: Number(el.value) });
	});
	box.addEventListener("click", async (e) => {
		const el = (e.target as Element).closest<HTMLElement>("button");
		if (!el) return;
		if (el.dataset.preset) change(PRESETS[el.dataset.preset]);
		if ("reset" in el.dataset) {
			change(start);
			localStorage.removeItem(KEY);
		}
		if ("copy" in el.dataset) {
			// dark: the bar's line for GLASS_DARK.bar; light: every number, for GLASS
			const text = dark ? `bar: { ${bar.map(([k]) => `${k}: ${g[k]}`).join(", ")} },\n\tpill: { ${pill.map(([k]) => `${k}: ${g[k]}`).join(", ")} },` : SLIDERS.map(([k]) => `${k}: ${g[k]}`).join(", ");
			const ok = await navigator.clipboard.writeText(text).then(() => true, () => false);
			if (!ok) prompt("Copy these numbers", text);
			el.textContent = "Copied";
			setTimeout(() => (el.textContent = "Copy numbers"), 1200);
		}
	});
	draw();
}
