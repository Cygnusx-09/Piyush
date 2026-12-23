// Copy + images for /morii (Tangaliya design tool, Morii Design internship).
// Source: Figma file 4r4C06bpAapQb5qX3mkIUw "internship-report", frame 830:31 "Desktop - 38". Copy verbatim except typo fixes
// ("artistis" → "artists", "crafts language" → "the craft's language"). Alt text is new.
import weavers from "../assets/case/morii/dscf6710.jpg";
import loom from "../assets/case/morii/img-0245.jpg";
import gallery from "../assets/case/morii/dscf8063.jpg";
import testing from "../assets/case/morii/img-0232.jpg";
import testing2 from "../assets/case/morii/img-0228.jpg";
import heroLight from "../assets/case/morii/hero-a.webp";
import heroDark from "../assets/case/morii/hero-b.webp";

export const morii = {
	title: "Making Traditional Craft Easier to Design For",
	description:
		"Built an interactive design tool that translates Tangaliya's visual and structural rules into a space for creative exploration and production-ready pattern making.",
	hero: [
		{ img: heroLight, alt: "The Tangaliya design tool in light mode, a dotted star motif drawn on the craft's grid" },
		{ img: heroDark, alt: "The tool in dark mode, a motif being drawn in the air with webcam hand tracking" },
	],
	dek: "Built an interactive design tool that translates Tangaliya's visual and structural rules into a space for creative exploration and production-ready pattern making.",
	details: [
		{ label: "Role", value: "Creative tech intern" },
		{ label: "Skills", value: "Research · Interaction design · Prototyping · Agentic coding (Claude Code, MCP)" },
	],
	context: {
		lead: "Morii Design creates contemporary textile work rooted in traditional craft. As the team explored more Crafts and techniques, translating visual ideas into production-ready instructions became slow and difficult to verify.",
		body: "The team develops new textile designs by bringing contemporary ideas into traditional craft processes. As its work expanded across crafts, each design required a careful translation from visual concept to the specific rules and instructions used to make it. That process took time and resources, making it harder to experiment and iterate.",
		images: [
			{ img: weavers, alt: "Two Tangaliya weavers holding up a large woven textile outside their homes", w: 445 },
			{ img: loom, alt: "A Tangaliya loom with a dark woven panel carrying a white dotted motif", w: 402 },
			{ img: gallery, alt: "Visitors looking at a framed Tangaliya textile in a gallery", w: 433 },
		],
	},
	problem: {
		lead: "Designing for this craft was a slow, time-consuming process. Artists and designers couldn’t work directly in the craft’s language; they had to translate their ideas into technical instructions. This interrupted creative flow and limited artistic expression.",
		body: [
			"The translation was also resource-intensive and difficult for artisans to interpret, yet still didn’t guarantee an accurate result.",
			"Designers needed room to explore. Practitioners needed precise, readable instructions. The existing workflow struggled to support both: paper charts were slow to prepare, while general-purpose design tools could not represent the craft’s grid accurately.",
		],
	},
	outcome: {
		lead: "I built a web-based design tool around the craft’s grid and construction rules, enabling designers and artists to create and explore patterns digitally and export charts for production.",
		video: { src: "/video/tangaliya-demo.mp4", poster: "/video/tangaliya-demo-poster.jpg", label: "Demo of the Tangaliya design tool" },
		body: [
			"I studied how the production process was constructed, observed where translation errors appeared, and spoke with the people who would use the output.",
			"Using a prototype-first approach, I designed the tool’s experience and interactions, then built it as a cross-device web app. Designers could create directly within the craft’s grid and export patterns in a format artisans could use.",
		],
	},
	learnings: {
		lead: "I brought the tool into the working context and gathered feedback on whether its output was clear and usable. That helped me evaluate the handoff beyond the screen.",
		body: "The craft’s grid and rules were the design language. The main delay came from translating ideas into that language, while the final instructions still needed to make sense to artisans working outside the digital tool.",
		images: [
			{ img: testing, alt: "Piyush showing the tool on a tablet to artisans sitting on the floor", w: 432 },
			{ img: testing2, alt: "Artisans gathered around a tablet, trying the pattern tool", w: 360 },
		],
	},
	next: "/okcupid",
};
