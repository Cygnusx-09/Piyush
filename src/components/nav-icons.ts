// Icons of the nav. To swap one: pick a name in ../../../nav-icon-list.html and paste its SVG from lucide.dev.
// PICK = Piyush's choice 2026-12-16 (W9 R6 L10 A13), Lucide (ISC). A = the set before it: Rune icons (Apache-2.0) + Lucide beaker.
// PICK is cut into parts (the classes) that move: src/styles/nav-icons.css. At rest each is the plain Lucide drawing.
export const ICON_SET: keyof typeof SETS = "PICK";

// Every page but Home has it, in both sets: Lucide house + the dark inside you see when its door opens
const home =
	'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path class="ho-inside" d="M9 12h6v9H9z" fill="currentColor" stroke="none" /></svg>';

// "Piyush", the way home, first in the bar on every page (2026-12-17): Lucide sparkle, his "random icon"
const piyush =
	'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path class="sp-star" d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /></svg>';

type Icons = { piyush: string; home: string; work: string; research: string; lab: string; about: string };
const SETS = {
	PICK: {
		piyush,
		home,
		work: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\"><path d=\"M18.45 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\" /><path class=\"fo-side\" d=\"M20 10v6\" /><clipPath id=\"fo-mouth\"><path d=\"M0 0H24V16.5H0Z\" /></clipPath><g clip-path=\"url(#fo-mouth)\"><path class=\"fo-doc\" d=\"M6 22V10a1 1 0 0 1 1-1h5.5l3.5 3.5V22\" stroke-width=\"1.7\" /></g><path class=\"fo-front\" d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5\" /></svg>", // folder-open
		research: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\"><path d=\"M6 18h8\" /><path d=\"M3 22h18\" /><path d=\"M14 22a7 7 0 1 0 0-14h-1\" /><path class=\"mi-sample\" d=\"M9 14h2\" /><g class=\"mi-tube\"><path d=\"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z\" /><path d=\"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3\" /></g></svg>", // microscope
		lab: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\"><path class=\"te-cursor\" d=\"M12 19h8\" /><path class=\"te-prompt\" d=\"m4 17 6-6-6-6\" /></svg>", // terminal
		about: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\"><g class=\"fa-frame\"><path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /><path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /></g><clipPath id=\"fa-window\"><path d=\"M0 4H24V20H0Z\" /></clipPath><g clip-path=\"url(#fa-window)\"><g class=\"fa-face\"><path class=\"fa-smile\" d=\"M8 14s1.5 2 4 2 4-2 4-2\" /><path class=\"fa-eyes\" d=\"M9 9h.01M15 9h.01\" /></g></g></svg>", // scan-face
	},
	// Rune + beaker
	A: {
		piyush,
		home,
		work: "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\"><g fill=\"none\"><path d=\"M9 3H4C3.44772 3 3 3.44772 3 4V9C3 9.55228 3.44772 10 4 10H9C9.55228 10 10 9.55228 10 9V4C10 3.44772 9.55228 3 9 3Z\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\r\n<path d=\"M20 3H15C14.4477 3 14 3.44772 14 4V9C14 9.55228 14.4477 10 15 10H20C20.5523 10 21 9.55228 21 9V4C21 3.44772 20.5523 3 20 3Z\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\r\n<path d=\"M20 14H15C14.4477 14 14 14.4477 14 15V20C14 20.5523 14.4477 21 15 21H20C20.5523 21 21 20.5523 21 20V15C21 14.4477 20.5523 14 20 14Z\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\r\n<path d=\"M9 14H4C3.44772 14 3 14.4477 3 15V20C3 20.5523 3.44772 21 4 21H9C9.55228 21 10 20.5523 10 20V15C10 14.4477 9.55228 14 9 14Z\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
		research: "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\"><g fill=\"none\"><path d=\"M10 2V10L13 7L16 10V2\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\r\n<path d=\"M4 19.5V4.5C4 3.11929 5.11929 2 6.5 2H19V22H6.5C5.11929 22 4 20.8807 4 19.5ZM4 19.5C4 18.1193 5.11929 17 6.5 17H19\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
		lab: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\"><path d=\"M4.5 3h15\" /><path d=\"M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3\" /><path d=\"M6 14h12\" /></svg>",
		about: "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\"><g fill=\"none\"><path d=\"M7 20.662V19C7 18.4696 7.21071 17.9609 7.58579 17.5858C7.96086 17.2107 8.46957 17 9 17H15C15.5304 17 16.0391 17.2107 16.4142 17.5858C16.7893 17.9609 17 18.4696 17 19V20.662M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12ZM15 10C15 11.6569 13.6569 13 12 13C10.3431 13 9 11.6569 9 10C9 8.34315 10.3431 7 12 7C13.6569 7 15 8.34315 15 10Z\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
	},
} satisfies Record<string, Icons>;

export const navIcons: Icons = SETS[ICON_SET];
