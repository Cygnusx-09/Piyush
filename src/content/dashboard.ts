// Copy for /dashboard-explorations (concept design, 2026-12-22): a short summary, then the two screens.
// The live dashboard is a copy of W:\Portfolio\Insternships\reconciliation-desk\desk, kept in public/desk: edit it there, then copy the folder over.
export const dashboard = {
	title: "Dashboard explorations",
	description: "Concept design for a payments dashboard, in light and dark.",
	summary: "A concept design for a finance team that checks payments every day. It puts three records side by side, marks the one that doesn't match, and explains why. Designed in light and dark.",
	details: [
		{ label: "Type", value: "Concept design, interactive prototype" },
		{ label: "Skills", value: "UI design · Interaction design · Motion · Prototyping · Agentic coding (Claude Code)" },
	],
	screens: [
		{ id: "light", name: "Light", src: "/desk/index.html" },
		{ id: "dark", name: "Dark", src: "/desk/index.html?theme=dark" },
	],
	film: { src: "/video/dashboard-explorations.mp4?v=2" /* v=2: new font; browsers keep the old file for a week */, label: "The payments dashboard loading and clearing matched payments, in light and then dark" },
	next: "/branding",
};
