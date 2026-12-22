// Canvas items and the links between them. Add, rename or remove entries here; the canvas reads nothing else.
// Each preview is a real page of this site, loaded at its true width.
export interface CanvasItem {
	/** Stable key for saved positions. Never reuse a removed ID. */
	id: string;
	/** Shown above the preview and copied on click. Must be unique. */
	name: string;
	/** Same-origin page path. */
	src: string;
	/** Viewport width the page renders at. */
	width: number;
	/** Screen height: the page scrolls inside the frame. Leave out to show the whole page at full height
	 *  (only for pages whose layout doesn't depend on window height, e.g. /morii). */
	height?: number;
	/** Starting position in canvas units. */
	x: number;
	y: number;
}

/** A node line from one screen to another: how a visitor gets there. */
export interface CanvasLink {
	from: string;
	to: string;
	label: string;
}

const W = 1440, H = 900, COL = 2640, ROW = 1800, X0 = 3000; // flow sits right of the Morii pair

export const items: CanvasItem[] = [
	{ id: "morii-desktop", name: "Morii · desktop 1440", src: "/morii", width: 1440, x: 0, y: 0 },
	{ id: "morii-phone", name: "Morii · phone 390", src: "/morii", width: 390, x: 1600, y: 0 },

	// Site flow: one desktop screen per page
	{ id: "flow-home", name: "Home · screen", src: "/", width: W, height: H, x: X0, y: ROW / 2 },
	{ id: "flow-okcupid", name: "OkCupid · screen", src: "/okcupid", width: W, height: H, x: X0 + COL, y: 0 },
	{ id: "flow-sukhisoul", name: "SukhiSoul · screen", src: "/sukhisoul", width: W, height: H, x: X0 + COL * 2, y: 0 },
	{ id: "flow-crd", name: "Khadi Wool · screen", src: "/crd", width: W, height: H, x: X0 + COL * 3, y: 0 },
	{ id: "flow-branding", name: "Surabhi Bakery · screen", src: "/branding", width: W, height: H, x: X0 + COL * 4, y: 0 },
	{ id: "flow-sleep", name: "Sleep debt · screen", src: "/sleep-debt", width: W, height: H, x: X0 + COL, y: ROW },
	{ id: "flow-morii", name: "Morii · screen", src: "/morii", width: W, height: H, x: X0 + COL * 2, y: ROW },
	{ id: "flow-dashboard", name: "Dashboard explorations · screen", src: "/dashboard-explorations", width: W, height: H, x: X0 + COL * 3, y: ROW },
	{ id: "flow-about", name: "About · screen", src: "/about", width: W, height: H, x: X0 + COL, y: ROW * 2 },

	// Components kept for reference
	{ id: "part-footer-old", name: "Footer (old) · component", src: "/canvas-parts/footer", width: W, x: 0, y: 6400 },
	{ id: "part-footer-b", name: "Footer · B index · component", src: "/canvas-parts/footer-b", width: W, x: W + 200, y: 6400 },

	// Finished component, picked from the five feels below
	{ id: "part-scroll-loupe", name: "ScrollLoupe · component", src: "/canvas-parts/scroll-loupe", width: W, height: H, x: 0, y: 7000 - H },

	// Section index: five motion feels, one screen each (scroll inside to drive the rail)
	...(["magnify", "tape", "thread", "spring", "quiet"] as const).map((v, k) => ({
		id: `part-si-${v}`,
		name: `Section index · ${k + 1} ${v[0].toUpperCase()}${v.slice(1)}`,
		src: `/canvas-parts/section-index/${v}`,
		width: W,
		height: H,
		x: (k % 3) * (W + 200),
		y: 8000 + Math.floor(k / 3) * (H + 300),
	})),
];

export const links: CanvasLink[] = [
	{ from: "flow-home", to: "flow-okcupid", label: "Work card" },
	{ from: "flow-home", to: "flow-sukhisoul", label: "Work card" },
	{ from: "flow-home", to: "flow-branding", label: "Work card" },
	{ from: "flow-home", to: "flow-morii", label: "Work card" },
	{ from: "flow-home", to: "flow-sleep", label: "Research card" },
	{ from: "flow-home", to: "flow-crd", label: "Research card" },
	{ from: "flow-home", to: "flow-about", label: "Nav · About" },
	{ from: "flow-okcupid", to: "flow-sukhisoul", label: "Next project" },
	{ from: "flow-sukhisoul", to: "flow-dashboard", label: "Next project" },
	{ from: "flow-home", to: "flow-dashboard", label: "Work card" },
	{ from: "flow-dashboard", to: "flow-branding", label: "Next project" },
	{ from: "flow-branding", to: "flow-sleep", label: "Next project" },
	{ from: "flow-sleep", to: "flow-crd", label: "Next project" },
	{ from: "flow-crd", to: "flow-morii", label: "Next project" },
	{ from: "flow-morii", to: "flow-okcupid", label: "Next project" },
];
