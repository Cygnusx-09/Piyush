// Sliders for the hero reel's edge (blur + white fade). Localhost only: HeroReel.astro loads it behind import.meta.env.DEV.
// Values are kept in this browser until Reset; the site only changes when the numbers at the top of HeroReel's <style> do.
const KEY = "reel-edge";
type Knob = [prop: string, label: string, min: number, max: number, step: number, unit: string];
const KNOBS: Knob[] = [
	["--edge-blur", "Blur", 0, 40, 1, "px"],
	["--blur-reach", "Blur reach", 0, 50, 1, ""],
	["--fade", "White reach (sides)", 0, 50, 1, "%"],
	["--fade-v", "White reach (top/bottom)", 0, 40, 1, "%"],
	["--fade-white", "White strength", 0, 1, 0.05, ""],
];

export function reelPanel(reels: HTMLElement[]) {
	if (!reels.length || window.top !== window) return; // not inside /canvas previews
	const base = getComputedStyle(reels[0]);
	const defaults = Object.fromEntries(KNOBS.map(([p]) => [p, parseFloat(base.getPropertyValue(p))]));
	let saved: Record<string, number> = {};
	try { saved = JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { /* fresh start */ }
	const vals: Record<string, number> = { ...defaults };
	for (const [p, , min, max] of KNOBS) if (typeof saved[p] === "number" && saved[p] >= min && saved[p] <= max) vals[p] = saved[p];

	const apply = () => {
		for (const [p, , , , , u] of KNOBS) for (const r of reels) r.style.setProperty(p, `${vals[p]}${u}`);
		try { localStorage.setItem(KEY, JSON.stringify(vals)); } catch { /* storage off */ }
	};

	const box = document.createElement("details");
	box.id = "reel-panel";
	box.open = true;
	box.innerHTML = `<summary>Hero edge</summary>`;
	const outs = new Map<string, [HTMLInputElement, HTMLOutputElement]>();
	for (const [p, label, min, max, step, u] of KNOBS) {
		const row = document.createElement("label");
		const name = document.createElement("span");
		name.textContent = label;
		const out = document.createElement("output");
		const input = Object.assign(document.createElement("input"), { type: "range", min: String(min), max: String(max), step: String(step), value: String(vals[p]) });
		const show = () => (out.textContent = `${vals[p]}${u || (p === "--blur-reach" ? "%" : "")}`);
		input.addEventListener("input", () => { vals[p] = Number(input.value); show(); apply(); });
		show();
		row.append(name, out, input);
		box.append(row);
		outs.set(p, [input, out]);
	}
	const btns = document.createElement("div");
	const reset = Object.assign(document.createElement("button"), { type: "button", textContent: "Reset" });
	const copy = Object.assign(document.createElement("button"), { type: "button", textContent: "Copy numbers" });
	reset.addEventListener("click", () => {
		Object.assign(vals, defaults);
		for (const [p, [i]] of outs) { i.value = String(vals[p]); i.dispatchEvent(new Event("input")); }
		try { localStorage.removeItem(KEY); } catch { /* storage off */ }
	});
	copy.addEventListener("click", async () => {
		const text = KNOBS.map(([p, , , , , u]) => `${p}: ${vals[p]}${u};`).join("\n");
		try { await navigator.clipboard.writeText(text); copy.textContent = "Copied"; } catch { prompt("Copy these numbers:", text); }
		setTimeout(() => (copy.textContent = "Copy numbers"), 1200);
	});
	btns.append(reset, copy);
	box.append(btns);

	const css = document.createElement("style");
	css.textContent = `
		#reel-panel { position: fixed; left: 16px; bottom: 16px; z-index: 1000; box-sizing: border-box; width: 248px; padding: 12px 14px; background: #fff; color: #111; border-radius: 14px; box-shadow: 0 0 0 1px rgb(0 0 0 / .08), 0 8px 24px rgb(0 0 0 / .12); font: 13px/1.3 "Google Sans Flex", system-ui, sans-serif; }
		#reel-panel:not([open]) { width: auto; }
		#reel-panel summary { cursor: pointer; font-weight: 600; }
		#reel-panel label { display: grid; grid-template-columns: 1fr auto; row-gap: 2px; margin-top: 10px; }
		#reel-panel output { color: #595959; font-variant-numeric: tabular-nums; }
		#reel-panel input { grid-column: 1 / -1; width: 100%; height: 20px; margin: 0; accent-color: #111; cursor: pointer; }
		#reel-panel div { display: flex; gap: 6px; margin-top: 12px; }
		#reel-panel button { flex: 1; padding: 8px 4px; border: 0; border-radius: 8px; background: #efefef; color: inherit; font: inherit; cursor: pointer; }
		#reel-panel button:hover { background: #e2e2e2; }
		#reel-panel :focus-visible { outline: 2px solid #111; outline-offset: 2px; }`;
	document.head.append(css);
	document.body.append(box);
	apply();
}
