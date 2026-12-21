// Liquid glass on the nav (bilalgursen/liquid-glass, MIT, files copied unchanged into components/liquid-glass).
// The nav is plain HTML: React only holds the glass layers, portalled into the bar and its travelling pill.
// Until they draw, and for good without WebGL2, the flat CSS look of HomeNav.astro stays.
// Not the kit's GlassButtonGroup/GlassTabs: those are a toolbar and a radio group, and these are links to pages.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import { GlassLayer } from "../components/liquid-glass/glass-layer";
import { GLASS_PANEL } from "./dev-panels"; // localhost slider panels on/off

// The look of the glass: Piyush's final numbers, 2026-12-20 (bar + Contact + pill). Tune it with the sliders on localhost (glass-panel.ts), then paste the copied numbers here.
// Before (2026-12-16): tint .2, frost 1.5, bend .5, depth 1.1, rainbow .15, shine .6, edge .95, shadow .85; pill shine/inner/edge 1.15, shadow 1.
export const GLASS = {
	tint: 0.1, // 0 = fully see-through, 1 = solid white. Lower is clearer, but icons get lost over dark photos
	frost: 2, // px of blur on what shows through the bar
	bend: 0.7, // how hard the edge bends the page behind it
	depth: 1.1, // how far in from the edge the bend reaches
	rainbow: 0, // colour split at the edge
	shine: 0, // light and inner shading on the bar
	edge: 1.5, // the bright line round the bar
	shadow: 0, // under the bar
	// the travelling pill
	pillWhite: 1, // 0 = black, 1 = white. Under 0.5 its text turns white
	pillSolid: 1, // lower lets the bar and the page show through; the word gets harder to read over photos
	pillShine: 0.5, // light on it
	pillInner: 0.15, // grey shading inside its edge: what makes it look pressed in
	pillEdge: 0.6, // the bright line round it
	pillShadow: 1.1, // under it
};
export type Glass = typeof GLASS;

const bar = document.querySelector<HTMLElement>("[data-nav-bar]");
const pill = document.querySelector<HTMLElement>("[data-nav-pill]");
const contact = document.querySelector<HTMLElement>("[data-contact-trigger]");
const way = document.querySelector<HTMLElement>("[data-way]"); // Back, case studies only
const me = document.querySelector<HTMLElement>("[data-me]"); // Piyush = home
const pills = [pill, document.querySelector<HTMLElement>("[data-contact-pill]"), ...document.querySelectorAll<HTMLElement>("[data-chip-pill]")]; // one pill for the row, shown in pieces: nav-pill.ts
let set: (g: Glass) => void = () => {};

/** The pills' colour lives in CSS: their glass paints itself in their own background. */
function paintPill(g: Glass) {
	const nav = pill?.closest<HTMLElement>("[data-site-nav]");
	if (!nav) return;
	const c = Math.round(g.pillWhite * 255);
	nav.dataset.pill = g.pillWhite < 0.5 ? "black" : "clear";
	nav.style.setProperty("--pill-fill", `rgb(${c} ${c} ${c})`);
	nav.style.setProperty("--pill-solid", String(g.pillSolid));
	for (const p of pills) p?.dispatchEvent(new Event("glass-measure"));
}
const show = (g: Glass) => {
	paintPill(g);
	set(g);
};

function NavGlass() {
	const [g, setGlass] = useState<Glass>(GLASS);
	set = setGlass;
	return (
		<>
			{[bar, contact, way, me].map((host) =>
				host &&
				createPortal(
					<GlassLayer
						tint={g.tint}
						blur={g.frost}
						optics={{ tintColor: "#fff", refraction: g.bend, bendDepth: g.depth, dispersion: g.rainbow, light: g.shine, inner: g.shine, rim: g.edge, shadow: g.shadow }}
						swell={false}
					/>,
					host,
				),
			)}
			{/* tinted: takes its colour from the pills' own CSS background */}
			{pills.map((p) => p && createPortal(<GlassLayer material="tinted" optics={{ light: g.pillShine, rim: g.pillEdge, inner: g.pillInner, shadow: g.pillShadow }} swell={false} />, p))}
		</>
	);
}
paintPill(GLASS);
// Contact's pill waits unseen: have its glass drawn afresh as it appears
for (const type of ["pointerenter", "focus"]) contact?.addEventListener(type, () => pills[1]?.dispatchEvent(new Event("glass-measure")));
createRoot(document.createElement("div")).render(<NavGlass />);

// Sliders: localhost only, left out of the built site. Not inside Home's live /about card.
if (GLASS_PANEL && window.top === window) {
	void import("./glass-panel").then(({ glassPanel }) => glassPanel(GLASS, (g) => show(g)));
}
