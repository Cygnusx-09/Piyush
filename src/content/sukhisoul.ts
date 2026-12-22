// Copy + images for /sukhisoul, ported from the Framer page (goGM9_0NH).
// Copy is verbatim except the typo fixes listed in SESSIONS.md; user-research quotes are untouched.
// Alt text is new (Framer had none). Framer's hidden duplicate "How we started" block is not ported.
import type { Seg } from "../components/case/Rich.astro";
import mvpMomentumHome from "../assets/case/sukhisoul/mvp-momentum-home.png";
import mvpMomentumDaily from "../assets/case/sukhisoul/mvp-momentum-daily.png";
import mvpSharedHabits from "../assets/case/sukhisoul/mvp-shared-habits.png";
import mvpMoodHome from "../assets/case/sukhisoul/mvp-mood-home.png";
import mvpReflect from "../assets/case/sukhisoul/mvp-reflect.png";
import mvpHabitCircle from "../assets/case/sukhisoul/mvp-habit-circle.png";
import timeline from "../assets/case/sukhisoul/timeline.png";
import auditProfile from "../assets/case/sukhisoul/audit-profile.png";
import auditPremium from "../assets/case/sukhisoul/audit-premium.png";
import auditWeeklyRhythm from "../assets/case/sukhisoul/audit-weekly-rhythm.png";
import auditNewHabit from "../assets/case/sukhisoul/audit-new-habit.png";
import auditMessageDialog from "../assets/case/sukhisoul/audit-message-dialog.png";
import auditAddProgress from "../assets/case/sukhisoul/audit-add-progress.png";
import auditMoodHome from "../assets/case/sukhisoul/audit-mood-home.png";
import researchAffinityNotes from "../assets/case/sukhisoul/research-affinity-notes.png";
import researchUsabilityTest from "../assets/case/sukhisoul/research-usability-test.png";
import researchAffinityWall from "../assets/case/sukhisoul/research-affinity-wall.png";
import researchInterview from "../assets/case/sukhisoul/research-interview.png";
import leanUxProcess from "../assets/case/sukhisoul/lean-ux-process.png";
import informationArchitecture from "../assets/case/sukhisoul/information-architecture.png";
import userFlow from "../assets/case/sukhisoul/user-flow.png";
import wfFirstHabit from "../assets/case/sukhisoul/wireframe-first-habit.png";
import wfChallenge from "../assets/case/sukhisoul/wireframe-challenge.png";
import wfStreakCalendar from "../assets/case/sukhisoul/wireframe-streak-calendar.png";
import wfTodaysGoal from "../assets/case/sukhisoul/wireframe-todays-goal.png";

const B = (t: string): Seg => ({ t, b: true });

export const sukhisoul = {
	title: "SukhiSoul — Piyush Bhayekar",
	description: "UX case study: redesigning SukhiSoul's habit app after an honest audit, usability testing and user research.",
	next: "/dashboard-explorations",
	hero: {
		name: "SukhiSoul",
		headline: "This one mistake changed our design process entirely",
		sub: "3 core problems. 1 redesign.",
		images: [
			{ src: mvpMomentumHome, alt: "MVP home screen: “Let’s kick off your routine”" },
			{ src: mvpMomentumDaily, alt: "MVP Momentum screen listing the habits you’re building daily" },
			{ src: mvpSharedHabits, alt: "MVP shared-habits screen" },
		],
	},
	overview: {
		label: "Project Overview",
		name: "SukhiSoul",
		// Framer indents this line with 31 spaces so it starts under the end of “SukhiSoul”; kept with white-space: pre-wrap
		body: ["                               is a ", B("wellness startup"), " focused on improving everyday lifestyles through three core pillars: ", B("Self Help, Relationships, and Mental Wellness.")] as Seg[],
		tags: [
			{ t: "Ongoing project", w: 128 },
			{ t: "UI/UX", w: 62 },
			{ t: "Mobile App", w: 97 },
			{ t: "Website", w: 75 },
		],
	},
	started: {
		label: "How we started",
		date: "June - August 2025",
		body: ["We were ", B("brought in to design a mobile app"), " that helps users build habits and improve their lifestyle. The ", B("first version"), " focused on habit tracking and mood logging, shipped as an ", B("MVP in 10 weeks.")] as Seg[],
		note: "The client wanted to move fast. We were a young team still figuring out our process. So we started with what we knew — design.",
		team: [
			{ k: "Company", v: ["SukhiSoul"] },
			{ k: "Year", v: ["2025-26"] },
			{ k: "Design Team", v: ["Piyush Bhayekar", "Dhanshri Deokar", "Madhura D Deshmukh"] },
			{ k: "Development team", v: ["2 Developers"] },
			{ k: "My Role", v: ["UI/UX Designer"] },
		],
	},
	again: {
		label: "Why are we doing it again",
		lead: "We tested the app internally and ran an honest audit.",
		points: [
			["The app ", B("didn't reflect how real users actually behave")],
			["Found ", B("critical UX gaps"), " in the flows, gaps that existed because we had no user research or usability testing in our process"],
			["The ", B("UI"), " got genuinely ", B("positive feedback"), ", that part was good"],
		] as Seg[][],
		phones: [
			{ src: mvpMoodHome, alt: "MVP home: “How are you feeling today?”" },
			{ src: mvpReflect, alt: "MVP reflection screen: “Reflect. Realign. Repeat.”" },
			{ src: mvpHabitCircle, alt: "MVP Habit Circle screen" },
		],
	},
	reflection: [
		["When we audited, we saw the real problem wasn't the UI ", "\n", "it was that we had been designing for users we had imagined."] as Seg[],
		["The founder brought clearer vision. We brought honest reflection. Together, we decided to go again with research first this time"] as Seg[],
	],
	going: {
		label: "How is it going",
		body: ["We sat with the founder and the team. ", B("Mapped out"), " exactly what we ", B("needed to do"), " this time. Then ", B("built a timeline"), " around it."] as Seg[],
	},
	timeline: {
		tags: ["Project Timeline", "Feb - April 26"],
		img: { src: timeline, alt: "Project timeline from February to April, each phase shown as a coloured bar" },
	},
	discovery: {
		label: "Discovery",
		body: ["We audited the ", B("existing MVP"), " against usability principles."] as Seg[],
		tag: "Heuristic Evaluation",
	},
	heuristics: {
		first: [
			["Most of the actions ", B("didn’t give"), " proper ", B("feedback")],
			["No clear way in, out, or back. Getting around the ", B("app wasn't intuitive")],
			[B("Terms"), " like Habit Circle and Momentum were ", B("confusing")],
		] as Seg[][],
		second: [
			["Users don't know there's a 3-habit limit until they hit it. Then they're sent to a premium ", B("page with no context"), "."],
			["No proper undo, no cancel, no way out ", B("user control is missing.")],
			["Progress data ", B("existed but"), " was ", B("difficult to find"), " reports and logs weren't in an obvious place."],
		] as Seg[][],
		firstImgs: [
			{ src: auditProfile, alt: "Audited screen: profile and settings" },
			{ src: auditPremium, alt: "Audited screen: premium upsell" },
			{ src: auditWeeklyRhythm, alt: "Audited screen: weekly rhythm chart" },
			{ src: auditNewHabit, alt: "Audited screen: new habit form" },
		],
		secondImgs: [
			{ src: auditMessageDialog, alt: "Audited screen: a message dialog over the app" },
			{ src: mvpMomentumHome, alt: "Audited screen: Momentum home" },
			{ src: auditAddProgress, alt: "Audited screen: adding progress for a habit" },
			{ src: auditMoodHome, alt: "Audited screen: mood check-in on the home screen" },
		],
	},
	research: {
		body: ["We ran ", B("7 usability testing"), " sessions giving users a set of tasks and watching how they moved through the app. We also conducted 1 in-depth ", B("user interview to understand how users think about habits"), ", wellness, and what they actually need from an app like this."] as Seg[],
		tag: "User Research",
		stats: [
			{ n: "7", label: "Usability tests" },
			{ n: "1", label: "User Interview" },
			{ n: "43+", label: "Issues" },
		],
		photos: [
			{ src: researchAffinityNotes, alt: "Handwritten heuristic evaluation notes from the user tests" },
			{ src: researchUsabilityTest, alt: "A participant using the app during a usability test" },
			{ src: researchAffinityWall, alt: "Affinity-mapping wall of sticky notes" },
			{ src: researchInterview, alt: "A user interview in progress" },
		],
	},
	insights: {
		tag: "Insights",
		// verbatim user-research quotes
		quotes: [
			"Login took almost 2 mins to complete  “I couldn't find sign up with google” ",
			"“Writing is confusing”",
			"“Mood logging can be more interactive”",
			"“looking at my progress everyday would motivate me more”",
			"“mutual involvement in habit circle”",
			"“how does the app help me stick to my habit”",
			"“i can do habits better if the apps make me commit to some streak ”",
		],
	},
	problems: {
		title: "Core Problems",
		body: ["We took everything we found from the heuristic evaluation, usability testing, and interviews and ", B("ran an Affinity Mapping session"), ". ", B("Grouped the insights into themes."), " Then prioritised the problems most likely to immediately ", B("improve the user flow.")] as Seg[],
		cards: [
			{ t: "1. Onboarding Optimisation", d: "Fix login and signup. Reduce the onboarding time to 60-70 seconds" },
			{ t: "2. Habit Retention", d: "Redesign the habit flow to reduce friction and support 21-day streak completion." },
			{ t: "3. Home screen hierarchy", d: "Redesign the home screen to reflect observed user behaviour" },
		],
	},
	ideation: {
		title: "Ideation",
		body: ["As a team finding the right process, we needed a framework that kept us aligned without slowing us down. We adopted ", { t: "Lean UX", b: true, i: true, c: "rgb(17, 17, 17)" }, " working closely with the founder and developers at every stage so decisions move fast without skipping what matters."] as Seg[],
		img: { src: leanUxProcess, alt: "Lean UX loop: concept, validate with client, iterate, validate, prototype, learn from user behaviour" },
		caption: "UX process from Jeff Gothelf’s Lean UX",
	},
	architecture: {
		ia: { src: informationArchitecture, alt: "Information architecture of the redesigned app" },
		caption: "Information Architecture",
		body: ["After finalising the", B(" information architecture"), " and mapping the flow, ", B("we built wireframes to pressure-test our decisions. We are running usability tests to check if the new flow is feeling intuitive, and then iterating on the findings to finalise the flow.")] as Seg[],
		flow: { src: userFlow, alt: "User flow mapped across the redesigned screens" },
		// Framer labels the flow board "Information Architecture" too — kept verbatim
		flowCaption: "Information Architecture",
	},
	wireframes: {
		title: "Wireframes",
		first: [
			{ t: "Simplified visual hierarchy on the first screen", d: "New users were landing on a screen that asked too much at once. We stripped it back to one clear action — build your first habit. Nothing else competing for attention." },
			{ t: "Challenge-based habit creation", d: "Instead of just adding a habit, users commit to a duration — 7, 15, 21, or 30 days. The commitment framing makes the habit feel intentional from the start, not just another item on a list." },
		],
		second: [
			{ t: "Streak and progress visible on the home screen", d: "Users were dropping habits they couldn't see. We brought streak count and daily progress directly onto the home screen." },
			{ t: "Checkmarks instead of dot indicators", d: "The dot-based completion system wasn't instantly readable. Checkmarks are they carry a universal meaning. " },
			{ t: "Floating button for habit creation", d: "Create a new habit from anywhere in the app, always one tap away." },
		],
		firstImgs: [
			{ src: wfFirstHabit, alt: "Wireframe: build your first habit" },
			{ src: wfChallenge, alt: "Wireframe: take up a challenge to create a habit" },
		],
		secondImgs: [
			{ src: wfStreakCalendar, alt: "Wireframe: habit streak with a monthly tracking calendar" },
			{ src: wfTodaysGoal, alt: "Wireframe: home screen with today’s goals and progress" },
		],
		ongoing: ["This project is currently ongoing. This flow is currently in user testing.", "\n", "Will update soon!", "\n", "Meanwhile you can check out the ", B("website "), { t: "here", b: true, href: "https://sukhisoul.com/" }] as Seg[],
	},
};
