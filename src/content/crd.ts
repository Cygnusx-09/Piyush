// Copy + images for /crd (Khadi wool of Bikaner, craft research & documentation), ported from the Framer page (biWJh9jvy).
// Copy is verbatim except the typo fixes listed in SESSIONS.md. Alt text is new (Framer had none).
// A trailing   mirrors Framer, which renders a paragraph's trailing space as &nbsp; (it widens the tag/pill).
// Hidden Framer nodes not ported: the duplicate title above the tags, an unused image under the abstract, the hidden
// "documenting the stories of khadi mandir" photo under Research Objectives.
import type { Seg } from "../components/case/Rich.astro";
import hero from "../assets/case/crd/hero-charkha-artisan.png";
import bagStitching from "../assets/case/crd/abstract-bag-stitching.png";
import shepherdInterview from "../assets/case/crd/field-shepherd-interview.png";
import woolScouring from "../assets/case/crd/field-wool-scouring.jpg";
import charkhaSpinning from "../assets/case/crd/field-charkha-spinning.png";
import jetharamInterview from "../assets/case/crd/field-jetharam-interview.png";
import khadiWeaving from "../assets/case/crd/field-khadi-weaving.png";
import fieldTeam from "../assets/case/crd/field-team.jpg";
import paymentRecords from "../assets/case/crd/field-payment-records.png";
import khadiProducts from "../assets/case/crd/field-khadi-products.jpg";
import khadiMandir from "../assets/case/crd/field-khadi-mandir.png";
import parvathi from "../assets/case/crd/artisan-parvathi.png";
import omprakash from "../assets/case/crd/artisan-omprakash.png";
import meera from "../assets/case/crd/artisan-meera.png";
import jetharam from "../assets/case/crd/artisan-jetharam.png";
import padma from "../assets/case/crd/artisan-padma.png";
import sohanlal from "../assets/case/crd/artisan-sohanlal.png";
import reportSpread from "../assets/case/crd/report-spread.png";
import reportAck from "../assets/case/crd/report-acknowledgment.png";

const B = (t: string): Seg => ({ t, b: true });

export const crd = {
	title: "Khadi Wool of Bikaner — Piyush Bhayekar",
	description: "A short-term ethnographic study of the khadi wool communities of Bikaner, Rajasthan: field research, craft documentation and research insights.",
	next: "/dashboard-explorations",
	hero: { src: hero, alt: "An artisan in white spinning yarn at a wooden charkha in a blue-walled room stacked with wool" },
	tags: ["Field Research", "Craft documentation", "Ethnographic Study\u00A0"],
	titleBold: "Nuanced Realities of Khadi Wool in Bikaner\u00A0",
	titleRest: "A Short-Term Ethnographic Study",
	facts: [
		{ k: "Project Timeline", v: ["2 Weeks"] },
		{ k: "Guided By", v: ["Dr Chandrashekar Joshi"] },
	],
	team: ["Piyush", "Jheel", "Anushka", "Aarya", "Deva", "Sagar", "Vansh"],
	college: "National Institute of Fashion Technology, Jodhpur",
	quote: "\"When people think of khadi, they imagine a proud tradition of self-reliance. What exists today is far more complicated.\"",
	abstract: [
		[
			"This report ",
			B("presents findings from a short-term ethnographic immersion in the khadi wool communities of Bikaner, Rajasthan, conducted by a team of student researchers."),
			" Our objective was to apply qualitative research methods to understand the social dynamics and systemic gaps within the craft ecosystem. The artisans, having been the subject of many studies, seemed to offer rehearsed responses, born from a skepticism that such research rarely leads to tangible improvements in their lives. To move beyond these scripted interactions, we adopted a more conversational and open-ended approach. By letting the artisans guide the discussions, we were able to discover a more nuanced reality. These conversations revealed the underlying tensions and complex relationships that shape the local khadi sector.",
		],
		// Framer splits this paragraph mid-sentence ("markets and / information"); joined here
		[
			"Our findings highlight a significant disconnect between official narratives and the lived experiences of the artisans. The very meaning of \"khadi\" is fluid, often shaped by individuals to serve their own interests. We observed a persistent gap between government policies designed to support craftspeople and the actual access to these schemes at the grassroots level. A key issue is the powerful role of intermediaries, who often control access to markets and information, reinforcing existing hierarchies and impacting the earnings of those at the very beginning of the supply chain, such as the wool-supplying shepherds. This has fostered a sense of detachment among the artisans, who feel that the benefits of their craft do not always reach them.",
		],
	] as Seg[][],
	abstractImg: { src: bagStitching, alt: "An artisan seated on the floor stitching green handles onto striped khadi bags" },
	objectives: "We aimed to study the craft of khadi wool in Bikaner and to understand the social dynamics and systemic gaps within its production community.",
	context: [
		"Bikaner, located in the arid Thar Desert region of northwestern Rajasthan, has historically been a significant centre of wool production and khadi (hand-spun, hand-woven cloth) activity. The district's pastoral communities supplied raw wool that fed into a network of spinners, weavers, and local traders embedded in the regional craft economy.",
		"The Khadi and Village Industries Commission (KVIC), established under the Khadi and Village Industries Commission Act of 1956, has maintained an institutional presence in this region, framing khadi production as a vehicle for rural self-reliance and livelihood generation rooted in Gandhian philosophy. It was within this ecosystem that we conducted our short-term ethnographic immersion.",
	],
	methods: ["Participant observation", "semi structured interviews", "visual analysis", "system mapping", "field notes\u00A0"],
	field: [
		{ src: shepherdInterview, cap: "interview with shepherds in desert", alt: "Student researchers talking with a shepherd beside his flock in the desert" },
		{ src: woolScouring, cap: "understanding raw wool cleaning and scouring", alt: "Workers sorting heaps of raw wool inside a green-walled shed" },
		{ src: charkhaSpinning, cap: "understanding the process of charkha and thread making", alt: "A researcher watching an artisan spin thread on a charkha" },
		{ src: jetharamInterview, cap: "Open ended interviews with Jetharam ji", alt: "Researchers interviewing Jetharam ji in a blue-walled home while a child looks on" },
		{ src: khadiWeaving, cap: "understanding the process of khadi weaving", alt: "Researchers taking notes beside a weaver at a wooden khadi loom" },
		{ src: fieldTeam, cap: "Field analysis and team", alt: "The research team with notebooks under a tree in a village" },
		{ src: paymentRecords, cap: "checking payment records of artisans at khadi mandir", alt: "Hands turning the pages of an artisan payment ledger" },
		{ src: khadiProducts, cap: "understanding the products made from khadi", alt: "A shopkeeper showing khadi garments to researchers in front of shelves of folded cloth" },
		{ src: khadiMandir, cap: "Observation at khadi mandir", alt: "Inside the khadi mandir office, with spools of yarn on the floor" },
	],
	scope: [
		"This was a short-term ethnographic immersion conducted by us as a team of student researchers. As such, we did not claim the depth or longitudinal continuity of extended fieldwork. Our findings were observational and qualitative in nature, drawn from conversational interviews, direct observation, and field notes gathered over a limited duration in Bikaner. We did not seek to be statistically representative; rather, we aimed to surface nuanced, ground-level perspectives that are often absent from quantitative or policy-focused assessments of the khadi sector.",
		"Our findings should be read as an initial mapping of the ecosystem's social dynamics a foundation for more sustained research rather than a comprehensive account.",
	],
	insights: [
		{
			t: "The Fluid and Contested Meaning of Khadi",
			d: "Khadi is often seen as “handwoven fabric,” but originally it means a fully handmade process from fibre to fabric tied to self‑reliance and sustainability. In practice parts of the process are now mechanized, and traders selectively highlight hand‑made stages, so the term has become fluid and loosely used, shaped more by market needs than clear standards.",
		},
		{
			t: "Gaps Between Policy and Practice: Government Schemes and Grassroots Realities",
			d: "Despite many government schemes for handloom and handicraft artisans, most remain unaware of or excluded from them. Middlemen and officials often say benefits are being passed on, but artisans frequently lack the required ID cards, find information hard to access, and report that little support actually reaches them, leading to a strong sense of exclusion and skepticism.",
		},
		{
			t: "Challenges for Shepherds and Raw Wool Suppliers",
			d: "Shepherds say government wool prices are too low and hard to access, making their livelihoods unviable. With a long supply chain, rising fodder and veterinary costs, and competition from imported Australian merino wool, sheep rearing has become risky and unattractive for younger generations, weakening the local khadi base. They also report minimal and poorly‑reached animal‑health support and feel trapped in a system where they cannot raise prices, deepening their economic strain and undermining pastoral livelihoods and the khadi supply chain.",
		},
		{
			t: "Skepticism About Research",
			d: "In our fieldwork, artisans and shepherds showed deep skepticism toward research and surveys, describing repeated visits from outsiders that bring questions and documentation but little visible change. This has led to fatigue and a rehearsed, performative style of response, tailored to what researchers or officials are expected to hear. Only with sustained engagement did deeper realities emerge, but the prevailing view remains that research mainly serves outsiders, with minimal impact on daily life and little incentive for open, honest reflection.",
		},
	],
	artisansIntro: "Each of these artisans welcomed us into their workspace and their world. Their voices, experiences, and daily realities form the core of this study — without their openness, this research would not have been possible.",
	artisans: [
		{ src: parvathi, name: "Parvathi ji", alt: "Parvathi ji spinning yarn at a charkha" },
		{ src: omprakash, name: "Omprakash ji", alt: "Portrait of Omprakash ji holding a cup" },
		{ src: meera, name: "Meera ji", alt: "Portrait of Meera ji beside a charkha wheel" },
		{ src: jetharam, name: "Jetharam Meghwal ji", alt: "Portrait of Jetharam Meghwal ji against a blue wall" },
		{ src: padma, name: "Padma Meghwal ji", alt: "Portrait of Padma Meghwal ji beside spools of wool" },
		{ src: sohanlal, name: "Sohanlal ji", alt: "Portrait of Sohanlal ji" },
	],
	report: {
		label: "Read More here",
		href: "https://www.behance.net/gallery/245969937/KHADI-WOOL-OF-BIKANER-CRD",
		imgs: [
			{ src: reportSpread, alt: "Open spread of the printed research report, with a photo of a sweet-maker and an essay page" },
			{ src: reportAck, alt: "Open spread of the printed research report showing the acknowledgment page" },
		],
	},
};
