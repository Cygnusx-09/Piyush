// Lab case studies (the dossier that opens from a card on /lab). Ported 2026-12-23 from the Lab site
// (W:\\Creative\\P5text, projects.js): description, team and process media. Titles and tools come from lab.ts.
// Media is served from this site: public/lab/m/ (copied by name; videos over 3 MB re-encoded, page scans over 500 KB
// resized to 1800 wide). An experiment with no entry here opens with just its own video or stills.
export type LabMedia = { type: "image" | "video"; src: string } | { type: "pair"; items: [string, string] };
// live: address of the working piece; shows an "Open live" link
export interface LabDossier { team?: string; live?: string; description: string; process: LabMedia[] }

export const dossiers: Record<string, LabDossier> = {
	"E-101": {
		description: "Motion Poster Design using Particle GPU system",
		process: [
			{ type: "pair", items: ["/lab/m/e101--syn-video-port-1.mp4", "/lab/m/e101--syn-video-port-2.mp4"] },
		],
	},
	"E-102": {
		team: "Kavya, Vansh & Piyush",
		description: "Bluorng is a premium Indian streetwear brand built on bold graphics, quality craftsmanship, and community culture. This project proposes a concept retail store rooted in deep brand research — translating Bluorng's identity into a full sensory spatial experience.\n\nThe spatial strategy, \"The Bifurcated Flow,\" centers the layout around a Frosted Glass Plant Chamber — a glowing, sculptural nucleus that splits customer movement into two distinct retail journeys upon entry. Rather than one overwhelming open floor, visitors choose a path, each revealing a different facet of the brand through curated contrasts in material, light, and texture.",
		process: [
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--1.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--1-2.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--2.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--3.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--4.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--5.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--6.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--7.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--8.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--9.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--10.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--11.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--12.webp" },
			{ type: "image", src: "/lab/m/bluorng--bluorng-e-102--13.webp" },
		],
	},
	"E-103": {
		description: "Video to Points with instancing in touchdesigner",
		process: [
			{ type: "video", src: "/lab/m/flower-e103--flower-port-video.mp4" },
		],
	},
	"E-129": {
		live: "/himachal",
		description: "A data visualisation of the latest snow-affected areas in Himachal Pradesh, in the style of retro anime.\n\nIt maps 13 places hit by avalanches and heavy snow between 28 and 31 December 2026. Red dots blink first, then the list types itself out like an old terminal. Open a place and the map moves in and tilts, and the mountains rise as height lines. The sounds are made in code, and a control panel tunes the speed, look and sound.\n\nFrom news reports up to 31 December 2026; locations are approximate. Border © OpenStreetMap contributors. Heights: Mapzen Terrain Tiles.",
		process: [
			{ type: "video", src: "/lab/e-129.mp4" },
			{ type: "image", src: "/lab/m/e129--controls.webp" },
		],
	},
	"E-128": {
		description: "A concept exploration: how could one person guide 174 drones from a single screen?\n\nThe view moves in one continuous shot, from the whole globe down to a single drone, to keep your sense of place. Problems come first: the screen shows which drone needs help, and one key takes you there. The visual language draws on star maps, node graphs and pilot displays.",
		process: [
			{ type: "video", src: "/lab/e-128.mp4" },
		],
	},
	"E-127": {
		description: "A concept exploration: what if you could look through the body one organ at a time? It starts at the head, then a lens moves in on the heart, brain, eyes, blood, DNA, lungs, liver, kidneys or stomach.\n\nThe organs are drawn live in code, with no photos or downloaded models.",
		process: [
			{ type: "video", src: "/lab/e-127.mp4" },
		],
	},
	"E-104": {
		description: "Vibecoded",
		process: [
			{ type: "video", src: "/lab/m/e104--portfolio-phy-export.mp4" },
		],
	},
	"E-107": {
		description: "HandCrafted",
		process: [
			{ type: "pair", items: ["/lab/m/e107--screenshot-2026-04-10-185829.webp", "/lab/m/e107--screenshot-2026-04-10-185906.webp"] },
			{ type: "pair", items: ["/lab/m/e107--screenshot-2026-04-10-190001.webp", "/lab/m/e107--screenshot-2026-04-10-190908.webp"] },
		],
	},
	"E-108": {
		description: "Designed a magazine for a class project built around the things that inspire me.",
		process: [
			{ type: "image", src: "/lab/m/e-108--cover.webp" },
			{ type: "image", src: "/lab/m/e-108--design-2-magazinhe-p1.webp" },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p2.webp", "/lab/m/e-108--design-2-magazinhe-p3.webp"] },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p4.webp", "/lab/m/e-108--design-2-magazinhe-p5.webp"] },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p6.webp", "/lab/m/e-108--design-2-magazinhe-p7.webp"] },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p8.webp", "/lab/m/e-108--design-2-magazinhe-p9.webp"] },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p11.webp", "/lab/m/e-108--design-2-magazinhe-p12.webp"] },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p13.webp", "/lab/m/e-108--design-2-magazinhe-p14.webp"] },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p15.webp", "/lab/m/e-108--design-2-magazinhe-p16.webp"] },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p17.webp", "/lab/m/e-108--design-2-magazinhe-p18.webp"] },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p19.webp", "/lab/m/e-108--design-2-magazinhe-p20.webp"] },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p24.webp", "/lab/m/e-108--design-2-magazinhe-p25.webp"] },
			{ type: "pair", items: ["/lab/m/e-108--design-2-magazinhe-p26.webp", "/lab/m/e-108--design-2-magazinhe-p27.webp"] },
			{ type: "image", src: "/lab/m/e-108--design-2-magazinhe-p30.webp" },
		],
	},
	"E-105": {
		description: "Interactive brush trail following cursor to paint lines.",
		process: [
			{ type: "video", src: "/lab/m/p5brush1-ezgif.com-video-to-gif-converter.mp4" },
		],
	},
	"E-106": {
		description: "Used p5.js to paint generative flowers by mapping sine waves onto polar coordinates",
		process: [
			{ type: "video", src: "/lab/m/p5flower-ezgif.com-video-to-gif-converter.mp4" },
		],
	},
	"E-109": {
		description: "Exploration into L-systems with pop in touchdesigner",
		process: [
			{ type: "video", src: "/lab/m/organic-ezgif.com-optimize.mp4" },
		],
	},
	"E-110": {
		description: "Character-based rendering technique mapping custom ASCII set on text.",
		process: [
			{ type: "video", src: "/lab/m/asci11-2.mp4" },
		],
	},
	"E-111": {
		description: "Mathematical representation of a 3D donut rendered in real-motion ASCII characters.",
		process: [
			{ type: "video", src: "/lab/m/donut-ascii.mp4" },
		],
	},
	"E-112": {
		description: "Procedural geometry generation.",
		process: [
			{ type: "video", src: "/lab/m/generativegeo-ezgif.com-video-to-gif-converter.mp4" },
		],
	},
	"E-113": {
		description: "High-density particle simulation with gravitational attraction and repulsive forces.",
		process: [
			{ type: "video", src: "/lab/m/sagar-particles.mp4" },
		],
	},
	"E-114": {
		description: "Vibe coded a full data viz tool as a hackathon participants, India Aadhaar 2026",
		process: [
			{ type: "pair", items: ["/lab/m/e114--screenshot-2026-04-10-182315.webp", "/lab/m/e114--screenshot-2026-04-10-182329.webp"] },
			{ type: "image", src: "/lab/m/e114--screenshot-2026-04-10-182341.webp" },
		],
	},
	"E-115": {
		description: "A retro audio visualizer mapping live frequency data across analog-style VU meters and spectrum bars.",
		process: [
			{ type: "video", src: "/lab/m/screen-recording-2026-02-21-204141-1.mp4" },
		],
	},
	"E-116": {
		description: "letterforms derived from Lissajous curves tuned to the harmonic frequencies of Ravi Shankar's ragas.",
		process: [
			{ type: "pair", items: ["/lab/m/xy-e-116--jury-me-p1.webp", "/lab/m/xy-e-116--jury-me-p2.webp"] },
			{ type: "pair", items: ["/lab/m/xy-e-116--jury-me-p4.webp", "/lab/m/xy-e-116--jury-me-p7.webp"] },
			{ type: "pair", items: ["/lab/m/xy-e-116--jury-me-p10.webp", "/lab/m/xy-e-116--jury-me-p11.webp"] },
			{ type: "pair", items: ["/lab/m/xy-e-116--jury-me-p12.webp", "/lab/m/xy-e-116--jury-me-p13.webp"] },
			{ type: "pair", items: ["/lab/m/xy-e-116--jury-me-p14.webp", "/lab/m/xy-e-116--jury-me-p15.webp"] },
			{ type: "image", src: "/lab/m/xy-e-116--jury-me-p18.webp" },
		],
	},
	"E-117": {
		description: "Vibe-coded a vector export tool with visible anchor points for design workflows",
		process: [
			{ type: "image", src: "/lab/m/e117--desktop-11.webp" },
		],
	},
	"E-118": {
		description: "fun little experiment with vibe coding",
		process: [
			{ type: "video", src: "/lab/m/screen-recording-2026-02-27-141004.mp4" },
		],
	},
	"E-119": {
		description: "A study of fungal growth patterns and movement using powershell gemini",
		process: [
			{ type: "video", src: "/lab/m/screen-recording-2025-08-02-110654-1-1.mp4" },
		],
	},
};

// grid videos on the Lab site (assets_optimized/<file>) -> this site
export const LAB_MEDIA: Record<string, string> = {
	"P5brush1-ezgif.com-video-to-gif-converter.mp4": "/lab/m/p5brush1-ezgif.com-video-to-gif-converter.mp4",
	"P5flower-ezgif.com-video-to-gif-converter.mp4": "/lab/m/p5flower-ezgif.com-video-to-gif-converter.mp4",
	"Organic-ezgif.com-optimize.mp4": "/lab/m/organic-ezgif.com-optimize.mp4",
	"Asci11 2_opt.mp4": "/lab/m/asci11-2.mp4",
	"Donut Ascii_opt.mp4": "/lab/m/donut-ascii.mp4",
	"GenerativeGeo-ezgif.com-video-to-gif-converter.mp4": "/lab/m/generativegeo-ezgif.com-video-to-gif-converter.mp4",
	"Sagar_Particles_opt.mp4": "/lab/m/sagar-particles.mp4",
	"Screen Recording 2026-02-21 204141(1)_opt.mp4": "/lab/m/screen-recording-2026-02-21-204141-1.mp4",
	"Screen Recording 2026-02-27 141004_opt.mp4": "/lab/m/screen-recording-2026-02-27-141004.mp4",
	"Screen Recording 2025-08-02 110654 1(1)_opt.mp4": "/lab/m/screen-recording-2025-08-02-110654-1-1.mp4",
	"Syn Video Port 3_opt.mp4": "/lab/m/syn-video-port-3.mp4",
	"store design.webp": "/lab/m/store-design.webp",
	"Flower Port Video(1)_opt.mp4": "/lab/m/flower-port-video-1.mp4",
	"screenrecordmp41-ezgif.com-gif-to-webp-converter.mp4": "/lab/m/screenrecordmp41-ezgif.com-gif-to-webp-converter.mp4",
	"Coolweb1-ezgif.com-video-to-gif-converter.mp4": "/lab/m/coolweb1-ezgif.com-video-to-gif-converter.mp4",
	"6-ezgif.com-optimize.mp4": "/lab/m/6-ezgif.com-optimize.mp4",
	"DataVisulaztion-ezgif.com-video-to-gif-converter.mp4": "/lab/m/datavisulaztion-ezgif.com-video-to-gif-converter.mp4",
	"Jury ME.pdf - Page 17 of 19.webp": "/lab/m/jury-me-p17.webp",
	"Anchor-ezgif.com-optimize.mp4": "/lab/m/anchor-ezgif.com-optimize.mp4"
};
