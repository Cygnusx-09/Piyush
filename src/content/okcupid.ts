// Copy + images for /okcupid, ported from the Framer page (NsNf_ByHI). Copy is verbatim except the typo fixes listed in
// SESSIONS.md; user quotes are untouched. Alt text is new (Framer had none).
// A trailing   is deliberate: Framer renders a paragraph's trailing space as &nbsp;, which glues it to the last
// word and can push that word onto a new line (or widen a pill) — kept so line breaks match.
// List numbers are Framer's own (each list item is its own numbered list there, some deliberately out of order).
import type { Seg } from "../components/case/Rich.astro";
import heroSplash from "../assets/case/okcupid/hero-splash.png";
import heroBestSelf from "../assets/case/okcupid/hero-best-self.png";
import heroStory from "../assets/case/okcupid/hero-tell-your-story.png";
import heroGoal from "../assets/case/okcupid/hero-relationship-goal.png";
import mustHaves from "../assets/case/okcupid/must-haves.png";
import heroDiscovery from "../assets/case/okcupid/hero-discovery.png";
import timeline from "../assets/case/okcupid/timeline.png";
import outDiscovery from "../assets/case/okcupid/outcome-discovery.png";
import outPulse from "../assets/case/okcupid/outcome-pulse-insight.png";
import outMustHaves from "../assets/case/okcupid/outcome-must-haves.png";
import flowTesting from "../assets/case/okcupid/existing-flow-testing.png";
import flowMap from "../assets/case/okcupid/existing-flow-map.png";
import deskSecondary from "../assets/case/okcupid/desk-secondary-research.png";
import deskCompetitive from "../assets/case/okcupid/desk-competitive-analysis.png";
import transcripts from "../assets/case/okcupid/research-transcripts.png";
import insightsBoard from "../assets/case/okcupid/research-insights.png";
import session1 from "../assets/case/okcupid/research-session-1.png";
import session2 from "../assets/case/okcupid/research-session-2.png";
import affinityMap from "../assets/case/okcupid/affinity-map.png";
import journeyMap from "../assets/case/okcupid/user-journey-map.png";
import realWorld from "../assets/case/okcupid/real-world-journey.png";
import ia from "../assets/case/okcupid/information-architecture.png";
import wireframes from "../assets/case/okcupid/wireframes.png";
import idea1Welcome from "../assets/case/okcupid/idea1-welcome.png";
import idea1About from "../assets/case/okcupid/idea1-about-yourself.png";
import idea1Story from "../assets/case/okcupid/idea1-tell-your-story.png";
import idea2Goal from "../assets/case/okcupid/idea2-relationship-goal.png";
import idea2Conflict from "../assets/case/okcupid/idea2-conflict-question.png";
import idea3Bio from "../assets/case/okcupid/idea3-profile-bio.png";
import idea4Review from "../assets/case/okcupid/idea4-review-profile.png";
import idea5Scroll from "../assets/case/okcupid/idea5-profile-scroll.png";
import idea5Why from "../assets/case/okcupid/idea5-why-match.png";

const B = (t: string): Seg => ({ t, b: true });
const P = (t: string): Seg => ({ t, c: "rgb(224, 0, 149)" });

export const okcupid = {
	title: "OkCupid — Piyush Bhayekar",
	description: "UX case study: rebuilding trust in OkCupid's compatibility matching through user research, mental-model research and a redesigned onboarding and discovery flow.",
	next: "/sukhisoul",
	hero: {
		label: "Project Overview",
		title: "Rebuilding trust in compatibility matching for OkCupid.",
		body: [B("OkCupid"), " is unique among dating platforms, ", B("rather than appearance-first swiping, it matches users through a question-based compatibility algorithm."), " In our research, most ", B("users"), " felt their matches weren't compatible in practice, and ", B("most couldn't explain what the score represented."), " We looked into why, and designed around it."] as Seg[],
		phones: [
			{ src: heroSplash, alt: "Redesigned OkCupid splash screen: “Dating for every single person”" },
			{ src: heroBestSelf, alt: "Onboarding screen “Your best self”, asking for profile photos" },
			{ src: heroStory, alt: "Onboarding screen “Tell your story” with an About Me field and Cupid Prompts" },
			{ src: heroGoal, alt: "Onboarding screen “Relationship Goal” with long-term, short-term and other options" },
			{ src: mustHaves, alt: "Onboarding screen “Define your Must-haves” with selectable tags" },
			{ src: heroDiscovery, alt: "Discovery feed showing a profile card with a 75% match score" },
		],
	},
	meta: [
		{ k: "My contribution", v: ["UX Research", "Design Ideation", "UI design"] },
		{ k: "Mentor", v: ["Prof. Prince Kumar"] },
		{ k: "Team", v: ["Kavya", "Piyush", "Sagar", "Tanush", "Vansh"] },
	],
	timeline: { left: "Project Timeline", right: "12 Days", img: { src: timeline, alt: "Project timeline from day 1 to day 12: user flow analysis, desk research, user research and mental model research" } },
	problem: {
		label: "The Problem",
		body: ["Users ", P("do not trust"), " the app's profile ", P("Match Score."), " This creates a fundamental ", P("Trust Gap"), ", as they do not believe the score is a genuine or ", P("accurate reflection of compatibility"), "."] as Seg[],
	},
	outcome: {
		label: "The Outcome\u00A0",
		body: ["We ", P("redesigned onboarding and discovery flow"), " that makes the compatibility score legible — surfacing the reasoning behind a match rather than just presenting a number."] as Seg[],
		imgs: [
			{ src: outDiscovery, alt: "Redesigned discovery profile with match score and Pulse Insight" },
			{ src: outPulse, alt: "Profile detail showing Pulse Insight, hobbies, Current Jam and Go-To Meal" },
			{ src: outMustHaves, alt: "Must-haves selection screen" },
		],
	},
	discovery: {
		intro: "Over 300 million people use dating apps worldwide. Scrolling through Reddit threads and app store reviews, the complaints were consistent and loud. We used that as a starting point to go deeper — into interviews and observation — to find the underlying cause.",
		word: "Discovery",
	},
	approach: {
		label: " Approach",
		steps: [
			{ t: "User Flow Analysis", d: "Mapped OkCupid's current system end-to-end sign up, profile setup, discovery, messaging to identify gaps." },
			{ t: "Desk Research", d: "Reviewed platform documentation, app store ratings, Reddit forums (r/OkCupid), and competitor analysis (Tinder, Bumble, Hinge, CMB).\u00A0" },
			{ t: "User Research", d: "Conducted usability testing and semi-structured interviews (in-person, calls, chat) with active users.\u00A0" },
			{ t: "Mental Model Research", d: "Mapped users' real-life dating decision processes. Asked targeted questions to surface subconscious evaluation criteria beyond app constraints." },
		],
	},
	existing: {
		label: "Existing User Flow",
		lead: "The gaps we uncovered in OkCupid’s existing user flow.",
		body: [B("We walked through OkCupid end-to-end"), ", sign up, profile setup, discovery, messaging to map the existing system and identify gaps before interviews, so conversations could probe specific areas rather than start from scratch."] as Seg[],
		gaps: [
			{ t: "01. Paywalls Block Core Features", d: "Core features were locked behind payment, making the app feel limiting before users could see real value.", gap: 26 },
			{ t: "02. No Way Out of Onboarding", d: "Users had to answer everything upfront — no pause, no skip option.", gap: 26 },
			{ t: "03. Silent Profile Invisibility", d: "Missing photos hides you from discovery without warning.", gap: 31 },
		],
		imgs: [
			{ src: flowTesting, alt: "Hands holding a phone while testing the OkCupid app" },
			{ src: flowMap, alt: "Map of OkCupid's existing screens: onboarding, editing profile details, updating preferences and messages" },
		],
		caption: "Initial testing of OkCupid App",
	},
	desk: {
		label: "Desk Research",
		items: [
			{ src: deskSecondary, cap: "Desk Research Findings", alt: "Secondary research findings: age, education, income, gender, location and occupation of online-dating users" },
			{ src: deskCompetitive, cap: "Market Study", alt: "Competitive analysis table comparing Tinder, Hinge, Bumble, Coffee Meets Bagel and OkCupid" },
		],
	},
	research: {
		label: "User Research",
		body: [B("We conducted usability tests and User interviews"), " across in-person, call, and chat sessions, with a questionnaire focusing on background and context, onboarding and profile setup, usage behavior, and experience with the match score."] as Seg[],
		goalsLabel: "Research Goals",
		goals: [
			["Understand ", B("why users chose OkCupid"), " and what they expected from it"],
			["Evaluate how users experienced the ", B("onboarding and profile setup process")],
			["Identify ", B("how users navigate the app"), " and what features they rely on"],
			["Assess whether ", B("users trust"), " the match score and ", B("what signals they actually use")],
			["Understand how users ", B("perceive the free version"), " and monetisation"],
		] as Seg[][],
		usersLabel: "Users",
		stats: [
			{ n: "80", l: "survey responses", w: 119 },
			{ n: "4", l: "User Interviews", w: 106 },
			{ n: "6", l: "Usability Tests", w: 105 },
		],
		photos: [
			{ src: transcripts, cap: "Interview transcripts", alt: "Interview transcripts laid out on a board" },
			{ src: insightsBoard, cap: "User interview insights", alt: "Interview questions next to colour-coded primary research insight notes" },
			{ src: session1, cap: "Usability testing(jaladhi)", alt: "Black-and-white photo of a usability testing session with a participant" },
			{ src: session2, cap: "User interview(maanya)", alt: "Black-and-white photo of a user interview around a table" },
		],
	},
	affinity: {
		label: "Affinity Mapping",
		body: [B("We analyzed insights from user interviews, surveys, and desk research"), ", grouping them into clear themes ", B("to understand recurring frustration patterns."), " This synthesis turned scattered quotes into actionable user pain points."] as Seg[],
		keyLabel: "Key Problems :",
		// quotes verbatim; blank lines are Framer's empty paragraphs. Titles carry soft hyphens (­): invisible unless the
		// card is too narrow for the word (tablet widths), where Framer would break mid-word instead.
		cards: [
			{ quote: ["\"So many scams happening...  match score doesn't seem to work\".", "", "\"Honestly didn't find more than 2 quality profiles in a hundred\"."], title: ["1. Low Profile", "Quality/Trust"] },
			{ quote: ["\"Questions were offensive\"", "", "", "\" A lot of questions were unnecessary\".", ""], title: ["2. On­board­ing", "Question Rele­vance"] },
			{ quote: ["\"UI was bad, lag in app.”", "", "", "\"UI feels like Instagram but doesn't work like Instagram\"."], title: ["3. Poor App", "Perfor­mance/UI"] },
		],
		map: { src: affinityMap, alt: "Affinity map grouping interview insights into themes" },
		mapCaption: "Affinity Map we made after taking insights from user research",
		bridge: ["This gave us ", B("clear direction"), " on real user problems from frustration patterns. Created one ", B("focused problem statement "), "so we stay on track during our 12 day sprint."] as Seg[],
	},
	statement: {
		label: "Problem Statement",
		body: ["Users ", B("do not trust"), " the app's profile ", B("Match Score"), ". This creates a fundamental Trust Gap, as ", B("they do not believe the score is a genuine"), " or accurate reflection of compatibility."] as Seg[],
	},
	journey: {
		label: "User Journey Mapping",
		flowLabel: "User Flow we choose",
		body: ["We mapped the existing user journey to ", B("understand the problem more deeply"), ". Choosing to ", B("focus on the trust gap"), ", we ", B("scoped our work"), " to the core flow\u00A0"] as Seg[],
		steps: ["Sign-in\u00A0", "Onboarding", "Discovery Feed", "Profile Engagement"],
		map: { src: journeyMap, alt: "Empathy map and existing user journey map: actions, thoughts, pain points, emotions and opportunities" },
		caption: "User Journey & Empathy Map",
	},
	pains: {
		label: "Identified User Pain Points",
		body: ["To understand ", B("why the trust gap exists"), ", we identified several factors across the journey that contribute to it."] as Seg[],
		items: [
			{ t: "Too Many and Irrelevant Questions😖", d: "Onboarding asks a large number of questions upfront. Many felt irrelevant to what users were actually looking for — so they rushed through or skipped them entirely." },
			{ t: "Lack of Transparency in Match Scores😢", d: "Users regularly got high match percentages with people they had nothing in common with. Without any reasoning behind the number, the score begins to feel unreliable." },
			{ t: "Incomplete Profiles Make the Score the Only Signal😕", d: "Many profiles contain very little information. Short bios and incomplete profiles make it difficult for users to evaluate compatibility, leaving the match score as the only signal." },
			{ t: "Matched With People From the Wrong Location😑", d: "Distance preferences were set but the app still showed profiles from other countries. Every irrelevant match made the algorithm feel more broken." },
		],
	},
	mental: {
		label: "Mental Model Research",
		q: "How People Actually Find Partners ?",
		body: [
			"Before jumping to solutions, we stepped back and asked how do people actually find partners in real life, without apps? We mapped the real-world dating journey through surveys and conversations.",
			"How people meet, how interest builds, and what steps happen before a relationship forms.",
			"This was one of the most interesting parts of the project. We tried to understand how people actually think before deciding to date someone.",
		],
		askedLead: "We asked people questions like:",
		asked: ["How do you decide to date someone?", "Why do you like someone — what factors contribute to that?", "What makes you feel compatible with a person?"],
		foundation: "This became the foundation for a more natural, user-friendly onboarding and discovery flow that mirrors how people actually think.",
		findingsTitle: "Key Findings of what people look in people before dating them",
		findings: ["Manners", "Attitude", "Confidence", "Tone of voice", "Presence", "Beliefs", "Body language", "Life priorities", "Mindset", "Education", "Intellect", "Fashion", "Hobbies", "Music taste"],
		map: { src: realWorld, alt: "Real-world dating journey map from meeting someone to forming a relationship" },
		mapCaption: "Real World Dating Journey Map",
		bridge: "-After understanding why the trust gap exists and learning how people evaluate compatibility in real life, we explored how the product experience could better support those signals.",
	},
	concept: "Conceptualization",
	ia: {
		label: "Information Architecture",
		body: ["We started ", B("Ideation of user flows"), ". With ", B("team discussion,"), " we picked the best flow and started wireframing."] as Seg[],
		img: { src: ia, alt: "Information architecture ideation diagram of the new app flow" },
		caption: "Information Architecture Ideation",
	},
	wire: {
		label: "Wireframes",
		body: ["We made initial designs on paper, then ", B("tested different flows with rapid prototyping"), ". After evaluation, we ", B("finalized a flow"), " and built a prototype."] as Seg[],
		img: { src: wireframes, alt: "Wireframes and prototype flow connecting the redesigned screens" },
		caption: "Wireframing & Prototyping",
	},
	refined: "Refined Mobile App",
	idea1: {
		label: "Idea 1",
		title: "An onboarding flow that builds trust, not friction",
		first: "Grouped onboarding into clear stages",
		stages: ["Login", "Personal Details", "Personality Questions"],
		imgs: [
			{ src: idea1Welcome, alt: "Phone-number login screen: “OkCupid Welcomes you!”" },
			{ src: idea1About, alt: "Personal details screen: “Tell us about yourself”" },
			{ src: idea1Story, alt: "Personality screen: “Tell your story” with Cupid Prompts" },
		],
		rest: ["Progress bar keeps users oriented, they always know what's left", "Skip the questions you don't want to answer", "Mobile number login replaces email Reducing fake accounts at the source"],
	},
	idea2: {
		label: "Idea 2",
		title: "Not everyone wants the same thing, so we stopped asking the same questions",
		cards: [
			{ img: { src: idea2Goal, alt: "Relationship Goal screen with “100+ people around Queens”" }, items: [{ n: 1, segs: ["Long Term, Short Term, Casual, Hookup, I'm not sure, each gets its own question path."] as Seg[] }, { n: 3, segs: ["\"100+ people around Queens\" shown on the goal screen so users move forward with real expectations."] as Seg[] }] },
			{ img: { src: idea2Conflict, alt: "Question screen: “How do you usually handle conflict in relationships?”" }, items: [{ n: 2, segs: ["Questions adapt based on the goal you choose."] as Seg[], strong: true }, { n: 4, segs: ["More invested goals unlock deeper, more relevant question sets."] as Seg[] }] },
		],
	},
	idea3: {
		label: "Idea 3",
		title: "A bio that's easy to write, with smart suggestions and AI",
		bio: { src: idea3Bio, alt: "Profile setup screen with an AI-assisted bio and Cupid prompts" },
		bioItems: [
			{ n: 1, segs: ["AI prompts and ", B("sample bios"), " remove the blank-page problem entirely"] as Seg[] },
			{ n: 3, segs: [B("Cupid prompts"), " go beyond \"About Me\" they let personality come through naturally"] as Seg[] },
		],
		must: { src: mustHaves, alt: "Must-haves selection screen" },
		mustItem: { n: 2, segs: ["Pick your ", B("Must-Haves "), "upfront they show as scannable tags on every profile card"] as Seg[] },
	},
	idea4: {
		label: "Idea 4",
		title: "Know what you look like before discovery\u00A0",
		items: [
			{ n: 1, segs: [B("Profile preview "), "shown before entering discovery\u00A0"] as Seg[] },
			{ n: 2, segs: [B("Fix "), "anything before going live"] as Seg[] },
		],
		img: { src: idea4Review, alt: "Review Profile screen previewing your own profile and must-haves before going live" },
	},
	idea5: {
		label: "Idea 5",
		title: "Understand the reasoning behind the match, not just the result",
		items: [
			{ n: 1, segs: [B("Dealbreakers "), "pinned at the top"] as Seg[], grey: true },
			// Framer's phone breakpoint shrinks only the second run of items 2–4 to 1.2rem; Piyush chose one size (1.5rem)
			{ n: 2, segs: [B("Pulse Insight"), " gives you a specific, personal reason to message"] as Seg[] },
			{ n: 3, segs: ["Current Jam and Go-To Meal add ", B("personality in a single glance")] as Seg[] },
			{ n: 4, segs: ["\"", B("Why this a Match?"), "\" panel on every profile shows shared must-haves, hobbies, and question answers"] as Seg[] },
		],
		scroll: { src: idea5Scroll, alt: "Full scroll of a redesigned profile: photo, Pulse Insight, “Why this a Match?”, hobbies and bio" },
		why: { src: idea5Why, alt: "“Why this a Match?” panel: shared must-haves and interests behind a 75% match" },
	},
	reflections: {
		label: "Reflections and Learning",
		items: [
			{ t: "Reflections\u00A0", d: "This project was genuinely fun and challenging for me. Doing the whole process in just one week pushed us a lot, but that also made it more exciting because every step actually mattered. Working with my team and mentor made the process smoother, and I learned a lot not just about UX, but also about how research can completely change the direction of a project." },
			{ t: "Learning", d: "This project made one thing very clear to me, user research is important, but mental model research can completely shift how you see the problem. It helped us move beyond the obvious issues and think about what people really look for in real life. That changed our solution in a much stronger way and made the whole project feel more meaningful." },
		],
	},
};
