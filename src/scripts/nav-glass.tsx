// Liquid glass on the nav (bilalgursen/liquid-glass, MIT, files copied unchanged into components/liquid-glass).
// The nav is plain HTML: React only holds the glass layers, portalled into the bar and its travelling pill.
// Until they draw, and for good without WebGL2, the flat CSS look of HomeNav.astro stays.
// Not the kit's GlassButtonGroup/GlassTabs: those are a toolbar and a radio group, and these are links to pages.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import { GlassLayer } from "../components/liquid-glass/glass-layer";
import { GlassPopupAnchor, GlassPopupSurface, useGlassPopup } from "../components/liquid-glass/glass-popup";
import { PULL, SPRINGS } from "../components/liquid-glass/engine";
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
export type Glass = typeof GLASS & { line?: number; lineWidth?: number } & Partial<typeof GLASS_DARK.pill>; // dark pages only: the bar's rim line, the Play pill

// Dark pages (a page marks itself data-glass-dark: /lab, 2026-12-23 "render glass in black background"). The kit has its
// own dark glass: on a dark surface it tints itself black instead of white and marks the host data-glass-tone="dark", and
// optics.dark sets that glass's tint and the line inside its rim. Its own Contact popup uses the same preset
// (glass-popup.tsx SURFACE_CARD: black tint, a 0.3 px white line at 79%). So here the white tint is simply not forced.
const DARK = !!document.querySelector("[data-glass-dark]");
// Look on dark pages (2026-12-23). "play" = the kit's "Play" button on its dark grid (<GlassButton size="xl" tint={0}>):
// clear, no tint, every optic at the kit's default (rim light, inner shade, light, a little colour split, drop shadow).
// "preset" = black tint + the popup's 0.3 px white rim line. His pick: the Play glass on the travelling pill only
// ("use it for the pill, not the whole nav"), the bar and the other pills stay "preset".
export const GLASS_DARK = {
	look: "preset" as "play" | "preset", // the bar, Piyush, Back, Contact
	pillLook: "play" as "play" | "tinted", // the pill that follows the cursor. "tinted" = a solid dark-grey pill (pillWhite)
	pillWhite: 0.22, // pillLook "tinted": dark grey, a step lighter than the bar (light pages: 1 = white)
	// The bar, Piyush, Back and Contact on dark pages ("preset"): its own numbers, so tuning it never moves the light
	// pages'. Same meanings as GLASS, except tint = how much BLACK covers the page behind it. Tune with the localhost
	// sliders ("Copy numbers" there gives this line).
	// his final numbers, 2026-12-23 (before: tint 0.35, frost 2, bend 0.7, depth 1.1, edge 1.5, line 0.79, lineWidth 0.3)
	bar: { tint: 0, line: 0, lineWidth: 0, frost: 0.5, bend: 1, depth: 0.5, rainbow: 0, shine: 0, edge: 0.3, shadow: 0 },
	// The Play pill (pillLook "play"): starts at the kit's own defaults, which is exactly the Play button. p = pill.
	// his final numbers, 2026-12-23 (before: the kit's defaults, pFrost 0, pBend 1, pShine 1, pInner 1, pEdge 1)
	pill: { pTint: 0, pFrost: 1, pBend: 0.6, pDepth: 1, pRainbow: 0.12, pShine: 2, pInner: 0.25, pEdge: 1.3, pShadow: 1 },
};
const START: Glass = DARK ? { ...GLASS, ...GLASS_DARK.bar, ...GLASS_DARK.pill, pillWhite: GLASS_DARK.pillWhite } : GLASS;
const PLAY = DARK && GLASS_DARK.look === "play";
const PLAY_PILL = DARK && GLASS_DARK.pillLook === "play";
/** the clear glass (bar, Piyush, Back, Contact, chips): tint, frost and optics */
const clearGlass = (g: Glass) =>
	PLAY
		? { tint: 0, blur: 0, optics: {} } // the kit's defaults, as GlassButton draws them
		: {
				tint: g.tint,
				blur: g.frost,
				optics: {
					...(DARK ? { borderWidth: g.lineWidth, dark: { tint: g.tint, tintColor: "#000000", borderColor: "#ffffff", borderAlpha: g.line } } : { tintColor: "#fff" }),
					refraction: g.bend, bendDepth: g.depth, dispersion: g.rainbow, light: g.shine, inner: g.shine, rim: g.edge, shadow: g.shadow,
				},
			};

const bar = document.querySelector<HTMLElement>("[data-nav-bar]");
const pill = document.querySelector<HTMLElement>("[data-nav-pill]");
const contact = document.querySelector<HTMLElement>("[data-contact-trigger]");
// CONTACT_STRETCH (NavContact.astro): the kit's GlassPopup draws Contact's glass and its box as one body, so the bar's
// own glass layer is not put on Contact as well.
const contactBox = document.querySelector<HTMLElement>("[data-contact][data-stretch] [data-contact-box]");
const way = document.querySelector<HTMLElement>("[data-way]"); // Back, case studies only
const me = document.querySelector<HTMLElement>("[data-me]"); // Piyush = home
const chips = [...document.querySelectorAll<HTMLElement>("[data-glass-chip]")];
// In-page chips (Open lab) answer the pointer (2026-12-21): hover swells the glass on wobbly springs, a press grows it,
// and hold-and-drag pulls it after the pointer, then it swings back like gel. false = still, like the nav.
const CHIP_WOBBLE = true;
// How much (2026-12-21 "the swell and pull is very less, make it more"). The library's own numbers stay untouched in its
// files; these are set on its exported settings at start-up. Only glass that swells is pulled or wobbles, and on this site
// that is only the in-page chips (the nav's glass is all swell={false}), so the nav is unaffected.
const CHIP_FEEL = {
	pullReach: 26, // px the glass follows a drag (library: 10)
	pullReachPerPx: 0.17, // of its width (library: 0.04)
	pullStretch: 0.26, // most it stretches along the pull (library: 0.12)
	pullBounce: 0.62, // swing back like gel when let go: 0 = none, towards 1 = more (library: 0.42)
	wobbleX: 0.24, // hover wobble damping, width: lower = wobblier (library: 0.42)
	wobbleY: 0.18, // hover wobble damping, height (library: 0.34)
};
if (CHIP_WOBBLE) {
	Object.assign(PULL, { reachMax: CHIP_FEEL.pullReach, reachPerPx: CHIP_FEEL.pullReachPerPx, stretchMax: CHIP_FEEL.pullStretch, releaseBounce: CHIP_FEEL.pullBounce });
	const springs = SPRINGS as unknown as Record<string, { omega: number; zeta: number }>;
	springs.hoverX = { ...springs.hoverX, zeta: CHIP_FEEL.wobbleX };
	springs.hoverY = { ...springs.hoverY, zeta: CHIP_FEEL.wobbleY };
} // in-page buttons dressed like Piyush (Home's Open lab); their inner pill is a [data-chip-pill], so it is in `pills` below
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
	const [g, setGlass] = useState<Glass>(START);
	set = setGlass;
	// "unfold" = the kit's Popover motion (the button's glass becomes the box), "stretch" = its Select's: NavContact.astro
	const unfold = contactBox?.closest("[data-contact]")?.getAttribute("data-stretch") === "unfold";
	const popup = useGlassPopup(unfold ? { opening: "morph", from: "bottom" } : {});
	return (
		<>
			{contactBox && contact && createPortal(<GlassPopupAnchor popup={popup} />, contact)}
			{contactBox && createPortal(<GlassPopupSurface popup={popup} />, contactBox)}
			{[bar, contactBox ? null : contact, way, me].map((host) =>
				host &&
				createPortal(
					<GlassLayer
						{...clearGlass(g)}
						swell={false}
					/>,
					host,
				),
			)}
			{chips.map((host) =>
				createPortal(
					<GlassLayer
						{...clearGlass(g)}
						swell={CHIP_WOBBLE}
						pull={CHIP_WOBBLE}
						// what the chip's glass pictures: only its own heading row (white). Default was the whole page, and
						// on Home that meant painting the moving Lab strip and its videos: a 2.4 s freeze (2026-12-22).
						backdrop=".sec-head"
					/>,
					host,
				),
			)}
			{/* tinted: takes its colour from the pills' own CSS background */}
			{pills.map((p) => p && createPortal(PLAY_PILL ? <GlassLayer tint={g.pTint} blur={g.pFrost} optics={{ refraction: g.pBend, bendDepth: g.pDepth, dispersion: g.pRainbow, light: g.pShine, inner: g.pInner, rim: g.pEdge, shadow: g.pShadow }} swell={false} /> : <GlassLayer material="tinted" optics={{ light: g.pillShine, rim: g.pillEdge, inner: g.pillInner, shadow: g.pillShadow }} swell={false} />, p))}
		</>
	);
}
paintPill(START);
// Contact's pill waits unseen: have its glass drawn afresh as it appears
for (const type of ["pointerenter", "focus"]) contact?.addEventListener(type, () => pills[1]?.dispatchEvent(new Event("glass-measure")));
createRoot(document.createElement("div")).render(<NavGlass />);

// Sliders: localhost only, left out of the built site. Not inside Home's live /about card.
if (GLASS_PANEL && window.top === window) {
	void import("./glass-panel").then(({ glassPanel }) => glassPanel(START, (g) => show(g), DARK));
}
