// Tune panel for the footer lawn: dev server only (SiteFooter imports it under import.meta.env.DEV).
// Sliders change CFG in garden-strip.ts live; "Copy values" copies them, to paste back as the new defaults there.
import { CFG } from "./garden-strip";

//           key            min     max    step     label
const SLIDERS: [keyof typeof CFG, number, number, number, string][] = [
	["bladeLength", 0.02, 0.11, 0.001, "Blade length"],
	["bladeWidth", 0.001, 0.005, 0.0001, "Blade width"],
	["density", 40, 220, 5, "Blades (thousands)"],
	["cutHeight", 0.1, 0.8, 0.01, "Height of cut grass"],
	["wind", 0, 3, 0.05, "Wind"],
	["touch", 0, 3, 0.05, "Push from the pointer"],
	["shadowSoft", 1, 24, 1, "Shadow softness"],
	["shadowDark", 0, 1, 0.02, "Shadow darkness"],
	["writeSpeed", 1, 16, 0.5, "Letters per second"],
	["wordHeight", 0.3, 0.95, 0.01, "Word size"],
	["letterFat", 0, 0.14, 0.005, "Letter thickness"],
];

export function mountTune(retune: () => (key: string) => void) {
	const btn = document.createElement("button"), box = document.createElement("div");
	btn.type = "button";
	btn.textContent = "Tune grass";
	btn.setAttribute("aria-expanded", "false");
	box.hidden = true;
	const css = "font:13px/1.3 'Google Sans Flex',system-ui,sans-serif;position:fixed;z-index:60;";
	btn.style.cssText = css + "left:12px;bottom:12px;padding:8px 12px;border:1px solid #ddd;border-radius:8px;background:#fff;cursor:pointer";
	box.style.cssText = css + "left:12px;bottom:52px;width:260px;max-height:calc(100svh - 80px);overflow:auto;padding:12px 16px;border:1px solid #ddd;border-radius:10px;background:#fff";
	btn.onclick = () => {
		box.hidden = !box.hidden;
		btn.setAttribute("aria-expanded", String(!box.hidden));
	};
	for (const [key, min, max, step, label] of SLIDERS) {
		const l = document.createElement("label"), o = document.createElement("output"), i = document.createElement("input");
		l.style.cssText = "display:grid;grid-template-columns:1fr auto;margin:8px 0";
		i.style.cssText = "grid-column:1/-1;width:100%;accent-color:#3b7a34";
		Object.assign(i, { type: "range", min, max, step, value: CFG[key] });
		o.textContent = String(CFG[key]);
		i.oninput = () => {
			(CFG as Record<string, number>)[key] = +i.value;
			o.textContent = i.value;
			retune()(key);
		};
		l.append(label, o, i);
		box.append(l);
	}
	const copy = document.createElement("button");
	copy.type = "button";
	copy.textContent = "Copy values";
	copy.style.cssText = "margin-top:4px;padding:6px 10px;border:1px solid #ddd;border-radius:6px;background:#fff;cursor:pointer;font:inherit";
	copy.onclick = async () => {
		try {
			await navigator.clipboard.writeText(JSON.stringify(CFG, null, "\t"));
			copy.textContent = "Copied";
		} catch {
			copy.textContent = "Could not copy";
		}
		setTimeout(() => (copy.textContent = "Copy values"), 1500);
	};
	box.append(copy);
	document.body.append(box, btn);
}
