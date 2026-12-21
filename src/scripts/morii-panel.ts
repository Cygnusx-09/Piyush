// /morii tuning panel: GSAP intro style + speed, scroll feel. Localhost only (morii.astro loads it behind import.meta.env.DEV).
// Values are kept in this browser until Reset; the site only changes when INTRO / SCROLL_* in morii.astro do.
import type Lenis from "lenis";
import { INTROS, playIntro, type Intro } from "./morii-intro";

const KEY = "morii-panel-v3"; // bumped so an older saved pick doesn't hide the new default
type Vals = { intro: Intro; pace: number; speed: number; catch: number };

export function moriiPanel(pageIntro: Intro) {
	const caseEl = document.querySelector<HTMLElement>(".case");
	const w = window as unknown as { __lenis?: Lenis };
	const defaults: Vals = { intro: pageIntro, pace: 1, speed: Number(caseEl?.dataset.scrollSpeed ?? 1), catch: Number(caseEl?.dataset.scrollCatch ?? 0.1) };
	const vals: Vals = { ...defaults };
	try {
		const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
		if ((INTROS as readonly string[]).includes(s.intro)) vals.intro = s.intro;
		if (s.pace >= 0.4 && s.pace <= 2) vals.pace = s.pace;
		if (s.speed >= 0.4 && s.speed <= 1.4) vals.speed = s.speed;
		if (s.catch >= 0.03 && s.catch <= 0.2) vals.catch = s.catch;
	} catch { /* fresh start */ }

	const save = () => { try { localStorage.setItem(KEY, JSON.stringify(vals)); } catch { /* storage off */ } };
	const scroll = () => { if (w.__lenis) { w.__lenis.options.wheelMultiplier = vals.speed; w.__lenis.options.lerp = vals.catch; } };
	const replay = () => { scrollTo({ top: 0 }); void playIntro(vals.intro, vals.pace); };
	scroll();
	void playIntro(vals.intro, vals.pace);
	if (window.top !== window) return; // inside /canvas previews: play, no panel

	const box = document.createElement("details");
	box.id = "morii-panel";
	box.open = true;
	box.innerHTML = `<summary>Intro + scroll (GSAP)</summary>`;

	const styleRow = document.createElement("label");
	const select = document.createElement("select");
	for (const s of INTROS) select.append(new Option(s, s, false, s === vals.intro));
	select.addEventListener("change", () => { vals.intro = select.value as Intro; save(); replay(); });
	styleRow.append(Object.assign(document.createElement("span"), { textContent: "Intro" }), select);
	box.append(styleRow);

	const sliders: [Exclude<keyof Vals, "intro">, string, number, number, number, (v: number) => string, () => void][] = [
		["pace", "Intro pace (lower = slower)", 0.4, 2, 0.05, (v) => `${v}×`, replay],
		["speed", "Scroll distance per notch", 0.4, 1.4, 0.05, (v) => `${v}×`, scroll],
		["catch", "Scroll catch-up (lower = floatier)", 0.03, 0.2, 0.005, (v) => v.toFixed(3), scroll],
	];
	const inputs: [keyof Vals, HTMLInputElement][] = [];
	for (const [k, label, min, max, step, fmt, onChange] of sliders) {
		const row = document.createElement("label");
		const out = document.createElement("output");
		const input = Object.assign(document.createElement("input"), { type: "range", min: String(min), max: String(max), step: String(step), value: String(vals[k]) });
		const show = () => (out.textContent = fmt(vals[k]));
		input.addEventListener("input", () => { vals[k] = Number(input.value); show(); save(); if (k !== "pace") onChange(); });
		input.addEventListener("change", () => k === "pace" && onChange());
		show();
		row.append(Object.assign(document.createElement("span"), { textContent: label }), out, input);
		box.append(row);
		inputs.push([k, input]);
	}

	const btns = document.createElement("div");
	const play = Object.assign(document.createElement("button"), { type: "button", textContent: "Replay" });
	const reset = Object.assign(document.createElement("button"), { type: "button", textContent: "Reset" });
	const copy = Object.assign(document.createElement("button"), { type: "button", textContent: "Copy" });
	play.addEventListener("click", replay);
	reset.addEventListener("click", () => {
		Object.assign(vals, defaults);
		select.value = vals.intro;
		for (const [k, i] of inputs) { i.value = String(vals[k]); i.dispatchEvent(new Event("input")); }
		try { localStorage.removeItem(KEY); } catch { /* storage off */ }
		replay();
	});
	copy.addEventListener("click", async () => {
		const text = `INTRO = "${vals.intro}"; intro pace ${vals.pace}; SCROLL_SPEED = ${vals.speed}; SCROLL_CATCH = ${vals.catch};`;
		try { await navigator.clipboard.writeText(text); copy.textContent = "Copied"; } catch { prompt("Copy these numbers:", text); }
		setTimeout(() => (copy.textContent = "Copy"), 1200);
	});
	btns.append(play, reset, copy);
	box.append(btns);

	const css = document.createElement("style");
	css.textContent = `
		#morii-panel { position: fixed; left: 16px; top: 96px; z-index: 1000; box-sizing: border-box; width: 248px; padding: 12px 14px; background: #fff; color: #111; border-radius: 14px; box-shadow: 0 0 0 1px rgb(0 0 0 / .08), 0 8px 24px rgb(0 0 0 / .12); font: 13px/1.3 "Google Sans Flex", system-ui, sans-serif; }
		#morii-panel:not([open]) { width: auto; }
		#morii-panel summary { cursor: pointer; font-weight: 600; }
		#morii-panel label { display: grid; grid-template-columns: 1fr auto; row-gap: 2px; margin-top: 10px; align-items: center; }
		#morii-panel output { color: #595959; font-variant-numeric: tabular-nums; }
		#morii-panel input { grid-column: 1 / -1; width: 100%; height: 20px; margin: 0; accent-color: #111; cursor: pointer; }
		#morii-panel select { font: inherit; padding: 4px 6px; border-radius: 6px; border: 1px solid #ddd; background: #fff; }
		#morii-panel div { display: flex; gap: 6px; margin-top: 12px; }
		#morii-panel button { flex: 1; padding: 8px 4px; border: 0; border-radius: 8px; background: #efefef; color: inherit; font: inherit; cursor: pointer; }
		#morii-panel button:hover { background: #e2e2e2; }
		#morii-panel :focus-visible { outline: 2px solid #111; outline-offset: 2px; }`;
	document.head.append(css);
	document.body.append(box);
}
