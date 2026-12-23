// The public pages, for sitemap.xml and llms.txt (2026-12-22). Add a page here when it goes live.
// Working pages (/canvas, /canvas-parts, /diagram-review, /research-map) stay out: Base.astro marks them noindex.
export const SITE_NAME = "Piyush Bhayekar";
export const SITE_SUMMARY =
	"Piyush Bhayekar is a product designer and HCI researcher from India. He designs mobile and web experiences with research and builds them with code: case studies in product design, UX research, systems thinking, ethnographic field work, creative technology and brand identity.";

export type SitePage = { path: string; title: string; about: string; group: "Main" | "Work" | "Research" };
export const PAGES: SitePage[] = [
	{ path: "/", title: "Home", about: "Selected work, research and Lab experiments.", group: "Main" },
	{ path: "/about", title: "About", about: "Who Piyush is and how he works.", group: "Main" },
	{ path: "/lab", title: "Lab", about: "Creative-coding and design experiments: TouchDesigner, p5.js, GLSL, Blender and vibe-coded tools, each with a short write-up.", group: "Main" },
	{ path: "/morii", title: "Morii Design", about: "A design tool that makes traditional Tangaliya weaving easier to design for, tested with artisans. Product design, prototyping, agentic coding (Claude Code, MCP), user testing.", group: "Work" },
	{ path: "/okcupid", title: "OkCupid", about: "Product design case study: rebuilding trust in OkCupid's compatibility matching through user research (80 survey responses, 4 interviews, 6 usability tests), mental-model research and a redesigned mobile onboarding and discovery flow.", group: "Work" },
	{ path: "/sukhisoul", title: "SukhiSoul", about: "UX case study: redesigning a habit app after an honest audit, usability testing and user research.", group: "Work" },
	{ path: "/dashboard-explorations", title: "Dashboard explorations", about: "Concept design for a payments dashboard in light and dark, shown live with sample data. UI design, interaction and motion.", group: "Work" },
	{ path: "/branding", title: "Surabhi Bakery", about: "Brand identity for a 55-year-old neighbourhood bakery in the old city of Jodhpur.", group: "Work" },
	{ path: "/sleep-debt", title: "Sleep debt", about: "Design research and systems thinking: a systems map of why students lose sleep.", group: "Research" },
	{ path: "/crd", title: "Khadi Wool, Bikaner", about: "A short-term ethnographic study of the khadi wool communities of Bikaner, Rajasthan.", group: "Research" },
];
