// /sleep-debt — copy mirrors Figma frame 120:15 ("Case — Sleep Systems v4").
// Edit wording in Figma first, then here. **double asterisks** = bold (rendered by md() in the page).
import spray from "../assets/sleep/map-spray.webp";
import affinity from "../assets/sleep/map-affinity.webp";
import soft from "../assets/sleep/map-soft.webp";
import hormonal from "../assets/sleep/map-hormonal.webp";
import cover from "../assets/sleep/cover-illustration.webp";
import cld from "../assets/sleep/map-cld.webp";
import actor from "../assets/sleep/map-actor.webp";
import a1 from "../assets/sleep/screen-a1-today.webp";
import a2 from "../assets/sleep/screen-a2-week.webp";
import a3 from "../assets/sleep/screen-a3-bodyclock.webp";
import a4 from "../assets/sleep/screen-a4-evening.webp";
import a5 from "../assets/sleep/screen-a5-plan.webp";
import b1 from "../assets/sleep/screen-b1-limits.webp";
import b2 from "../assets/sleep/screen-b2-limit.webp";
import b3 from "../assets/sleep/screen-b3-solved.webp";
import b4 from "../assets/sleep/screen-b4-wrong.webp";
import b5 from "../assets/sleep/screen-b5-need.webp";
import b6 from "../assets/sleep/screen-b6-late.webp";
import b7 from "../assets/sleep/screen-b7-lastnight.webp";
import type { Step } from "../components/research/FlowPlayer.astro";

export const sleep = {
	next: "/crd", // Next Project order (Piyush 2026-12-22): OkCupid → SukhiSoul → Dashboard → Surabhi Bakery → Sleep debt → Khadi → Morii → OkCupid
	title: "Mapping the sleep debt college students carry, our own included",
	description:
		"A systems-thinking study of why students lose sleep — the loops that keep us awake, and where a small push could change the whole system.",
	cover: { img: cover, alt: "Illustration of two children asleep under red and green quilts." },
	details: [
		{ label: "Course", lines: ["Design Strategy & Systems Thinking"] },
		{ label: "Team", lines: ["Dhanushri, Mansi, Jaladhi, Piyush (me), Sagar"] },
		{ label: "Skills", lines: ["Systems thinking", "Research synthesis", "UI/UX design", "Prototyping"] },
	],
	summary: [
		"Poor sleep is linked to lower grades, worse mood and, over years, to depression and heart disease, yet among college students it is still **treated as a matter of personal discipline**. India already sleeps less than most: the national average is about seven hours a night, second-lowest of 18 countries. Despite this, advice remains aimed at the individual (sleep earlier, use your phone less, try harder), and it often fails, because **the system around students creates barriers to behavioural change**: clustered deadlines, late hostel routines and apps designed to hold attention.",
		"Over two weeks, five of us used systems thinking to understand this **gap between knowing and doing**, among undergraduate students living in hostels in India. We combined five kinds of systems maps, four interviews and secondary research, and arrived at a concept for a sleep-debt tracker and app friction, which we propose as **a hypothesis to be tested**.",
	],
	inShort: [
		"**Sleep debt is a stock nobody can see**: it builds night by night, and its cost arrives late.",
		"**Two loops keep students awake, and willpower alone can’t break them.**",
		"**The actors with the most power over students’ sleep are the ones nobody blames.**",
	],
	researchQuestions: [
		"We examined how **academic pressure, digital engagement, shared beliefs and institutional routines interact** to keep students awake, **why advice aimed at the individual rarely changes behaviour, and why responsibility stays with the student**. By mapping these feedback loops, we sought to understand the barriers and enablers that shape students’ sleep, our own included.",
		"We then asked **where a small change could shift the system**, and which of those leverage points a design intervention could realistically reach. Ultimately, we aimed to propose interventions that **support students’ autonomy** rather than add to the pressure they already face.",
	],
	method: [
		"We grounded the project in **Donella Meadows’ Thinking in Systems** (2008), using its ideas of stocks and flows, feedback loops, delays and leverage points to read what we found. Alongside **semi-structured interviews** with students, we reviewed articles, studies and podcasts on sleep and digital habits. This choice was shaped by an early observation: every fix we heard was personal, while the causes we listed were not.",
		"To synthesise the research, we **mapped the problem five ways**, moving from a spray map of more than 30 factors to affinity, soft, actor and causal loop maps, each narrowing the last. This sequence became central in seeing sleep loss as **a set of loops rather than a set of habits**. We then evaluated our ideas against criteria drawn from Corina Sas’s work on ethical design for digital wellbeing and Kristen Berman’s on behaviour-change experiments, and placed them on a leverage ladder using Murphy and Jones’ leverage analysis. The findings point a direction; they are not statistically generalisable.",
	],
	processIntro: "Each map narrowed the last: from every factor we could name, to the few places where a change could matter.",
	maps: [
		{ img: spray, name: "Spray map", alt: "Hand-drawn spray map: more than 30 factors radiating from “inconsistent sleep cycle”." },
		{ img: affinity, name: "Affinity map", alt: "Hand-drawn affinity map grouping causes into five families." },
		{ img: soft, name: "Soft map", alt: "Hand-drawn soft map: chains of cause through FOMO, loneliness and mental pressure." },
		{ img: hormonal, name: "Hormonal fluctuation map", alt: "Hand-drawn map of hormonal disruption and dopamine chains." },
	],
	mapsCaption: "The original maps, drawn by hand as a team of five.",
	foundIntro: "Three insights answered our questions and shaped everything that followed.",
	insight1: {
		title: "1. Sleep debt is a stock nobody can see",
		text: "Every short night adds to a debt; **only extra sleep pays it back**, and a weekend lie-in repays only part of it. But **the debt is invisible**, so students judged their sleep by last night alone, not by what had piled up. And **the cost arrives late**: tonight’s scrolling shows up as next week’s fatigue and next month’s brain fog, long after anyone connects the two. A stock you can’t see is a stock you can’t manage.",
	},
	insight2: {
		title: "2. Two loops keep students awake, and willpower alone can’t break them",
		text: "Our maps pointed to **two reinforcing loops** at the centre of the problem. In the first, poor sleep weakens impulse control, scrolling becomes compulsive, and late-night screen time delays sleep even further, through bright light and by keeping the mind engaged. Because it peaks after midnight, we called it **the 2 am loop**. In the second, clustered deadlines push work into the night; the resulting fatigue slows progress, and procrastination brings more pressure. We called this **the pressure loop**. The one balancing loop we observed, caffeine, sugar and power naps, **masks the fatigue rather than reducing it**. We recognised this pattern in ourselves: at 2 am we were sleepy, not even enjoying the feed, and still couldn’t stop scrolling. Sleep loss, we realised, **weakens the very self-control that trying harder relies on**.",
	},
	cld: { img: cld, alt: "Hand-drawn causal loop diagram with “Adequate sleep” at the centre." },
	cldCaption: "Red marks a bad influence, blue a good one (green in our drawing). Dashed links with a ? are still to be confirmed.",
	insight3: {
		title: "3. The actors with the most power over students’ sleep are the ones nobody blames",
		text: "Our actor map placed the student at the centre, but **much of the pressure came from the outer rings**. Faculty cluster deadlines and set early timetables; hostels set curfews and late-night routines; platforms are designed to hold attention, with autoplay, infinite feeds and a steady supply of emotionally charged content. These are the actors that define the rules, yet **the blame lands on the student**: every tip we heard asked the student to change, and none asked the timetable, the hostel or the app to. Each actor makes sensible choices for its own goals, and together they produce a sleepless campus. Biology adds to it: around the age of twenty, people naturally fall asleep and wake up later than at any other time in life, so an early class asks many students to study while their bodies still expect to sleep, a mismatch researchers call **social jetlag**. Underneath sit the beliefs that keep the blame where it is: that productivity requires sacrifice, that all-nighters are normal and that sleep is a personal choice. Naming them changed our question from “why are students undisciplined?” to “**who shapes this choice, and who is held responsible for it?**”",
	},
	enablers:
		"Our research also pointed towards **enablers**. The students we spoke to already had small rituals that worked: a shower before bed, journalling, no phone for the last hour. And our maps showed levers outside the student: spreading deadlines out, flexible faculty, counselling and morning sunlight. Change seemed most likely where **personal habits and the system around them pulled in the same direction**.",
	actor: { img: actor, alt: "Hand-drawn actor map in three columns: micro, meso and macro actors." },
	intervention:
		"Our problem statement **changed three times**. Students could log seven hours and still wake up exhausted, so the question moved from how long they slept to how restored they woke. Meadows ranks a system’s goal third among twelve places to intervene: change what a system is trying to achieve, and everything downstream reorganises around it. **Our goal became rejuvenation**: waking up restored.",
	goodSolutionIntro:
		"Before judging any idea, we agreed what a good solution had to be, drawing on Corina Sas’s work on ethical design for digital wellbeing and Kristen Berman’s on behaviour-change experiments. Six ideas went through these criteria.",
	criteria: ["Ethical", "Long-term", "Sustainable", "Not a policy", "Not dependent on money", "Supports autonomy"],
	verdicts: [
		{ label: "Rejected", items: [["Morning-activities policy", "Needs institutional approval, and adds pressure instead of reducing it."], ["Awareness campaigns", "Knowing isn’t doing; motivation fades quickly."], ["Sleep-environment upgrades", "A calm room can’t beat a phone."]] },
		{ label: "Kept as support", items: [["Binaural beats", "Treats the night, not the loop that leads to it."], ["Digital friction", "Puzzles after an app limit. We later rebuilt it against its own critiques."]] },
		{ label: "Chosen", items: [["Sleep-debt tracking", "In the ring and band apps students already open every day. It makes the stock visible and explains what fills it."]] },
	],
	gapText:
		"Plotting all six ideas on Meadows’ ladder showed **an uncomfortable gap**: our maps pointed at goals and beliefs, but what we could build sat lower, at information flows. We come back to this in our learnings.",
	conceptIntro:
		"We propose two connected flows, both hypotheses to be tested. The first makes sleep debt visible and explains it; the second adds friction at the moment the debt is made.",
	flowA: {
		title: "Flow A · The sleep-debt view",
		is: "a layer inside the ring and band apps students already open every day, showing how much sleep they owe over the last seven nights, in hours and minutes.",
		does: "it names the most likely cause of last night’s shortfall, shows where the debt came from night by night, compares sleep with the student’s own body clock, and offers a plan for tonight inside their window.",
		why: "our first insight showed that sleep debt is a stock nobody can see, and that its cost arrives late. Making it visible, and explaining what fills it, gives students the feedback the system is missing. It measures sleep against each student’s own body clock rather than a fixed bedtime, so it doesn’t blame late sleepers. Instead it pairs the clash, an early class against a late body clock, with what the student can still change: a plan for tonight, morning light, and steadier wake times.",
	},
	flowB: {
		title: "Flow B · Friction for late-night apps",
		is: "app limits that ask a small question before each extra unlock, getting harder once the student’s sleep window opens.",
		does: "it shows the cost of ten more minutes in minutes of sleep, keeps closing the app as the main choice, offers a retry with no timer, and an honest “I need it” exit that is logged as chosen, not hidden.",
		why: "our second insight showed that the 2 am loop runs on tired self-control. Friction adds a pause exactly where willpower is weakest, without blame. It also pushes back against the engagement design our third insight described, on the student’s side rather than the platform’s.",
	},
	screensA: [
		{ img: a1, name: "Today", alt: "Today screen: 3 h 49 m sleep debt over the last 7 nights, with why you feel tired and a button for tonight’s plan." },
		{ img: a2, name: "Last 7 nights", alt: "Last 7 nights: 4 h 25 m added, 36 m paid back, 3 h 49 m owed, with a bar per night and a Body clock link." },
		{ img: a3, name: "Body clock", alt: "Body clock: last night was 55 m late against a 12:30–8:30 am window." },
	],
	screensACaption: "Today, Last 7 nights and Body clock. Every number comes from one simulated week of a late-sleeping student with a 9 am class.",
	details2: [
		"**Debt in plain words:** “3 h 49 m owed over the last 7 nights”. Hours and minutes, never a score.",
		"**One cause, one action:** “55 m past your window, and your 7:30 am alarm cut sleep 1 h short”, followed by a plan for tonight inside the user’s own window.",
	],
	screensB: [
		{ img: b2, name: "Limit reached", alt: "Limit screen: That’s your Instagram for today, with Close Instagram as the main button." },
		{ img: b4, name: "Wrong answer, no timer", alt: "Level 2: the answer 24 is not right; try again, there’s no timer." },
		{ img: b5, name: "I need it", alt: "What do you need it for? Work or study, Someone needs me, Something else." },
		{ img: b6, name: "Late-night mode", alt: "Level 4 in dark late-night mode: 10 more minutes now means about 25 m less sleep." },
	],
	screensBCaption: "Friction, rebuilt: the limit screen, a wrong answer with no timer, the “I need it” exit and late-night mode, where closing the app is the main button.",
	learnings: [
		"**The leverage gap:** our maps pointed at beliefs and goals; our concept sits at information flows. That gap is the most honest finding of this project.",
		"**Help or pressure:** a debt number motivates through pressure, in tension with our own autonomy criterion. The honest exit and the cost shown in minutes answer part of it, but a limit is still pressure.",
		"**Awareness isn’t action:** information only works once a person is already motivated. The stronger move is critical self-reflection (Mezirow): helping people question the assumptions behind 2 am, not just count its cost.",
		"**We were the users:** mapping our own loops was uncomfortable. We were more hooked than we thought.",
		"**Limits:** four interviews and a team of five over two weeks. The findings point a direction; they don’t prove one.",
		"**What I’d do next:** prototype a nightly reflection ritual paired with the debt view, and test it in a two-week diary study with 8–10 students, comparing debt alone with debt plus reflection. I would also test whether naming the class clash relieves guilt or adds stress, and whether anonymised, class-level data could make the case for later start times.",
	],
	openQuestion: "One question stays open: who should own the sleep-debt number, the user, the platform or the institution?",
	sources: [
		"Meadows, D. H. (2008). Thinking in Systems: A Primer. Chelsea Green Publishing.",
		"Murphy, R. J. A., & Jones, P. (2020). Leverage analysis: A method for locating points of influence in systemic design decisions. FormAkademisk, 13(2), 1–25.",
		"Mezirow, J. (1990). How critical reflection triggers transformative learning. In Fostering Critical Reflection in Adulthood. Jossey-Bass.",
		"Uleman et al. (2026). The Young Adult Sleep model: an evolving causal loop diagram of mental health dynamics. BMC Medicine, 24:159. https://doi.org/10.1186/s12916-026-04738-7",
		"Saikia, A. M., Das, J., Barman, P., & Bharali, M. D. (2019). Internet addiction and its relationships with depression, anxiety, and stress in urban adolescents of Kamrup District, Assam. J. Fam. Community Med., 26, 108–112.",
		"Digital addiction and sleep — PubMed 35682491. https://pubmed.ncbi.nlm.nih.gov/35682491/",
		"Fitbit (2019). Sleep data across 18 countries: average sleep duration by country.",
		"LocalCircles (2024). National survey on sleep in India (~41,000 responses).",
		"Roenneberg, T., et al. (2004). A marker for the end of adolescence. Current Biology, 14(24), R1038–R1039.",
		"Wittmann, M., Dinich, J., Merrow, M., & Roenneberg, T. (2006). Social jetlag: misalignment of biological and social time. Chronobiology International, 23(1–2), 497–509.",
		"Sas, C. — Ethical design for digital wellbeing and mental health.",
		"Berman, K. — Designing experiments for behaviour change.",
		"Background listening, not evidence: Raj Shamani podcasts (FO193 Dr Arvind; Dr Vishakha; FO419 Dr Manvir) on sleep, focus and routine.",
		"Design Council (2021). Beyond Net Zero: A Systemic Design Approach.",
		"Chang, A.-M., Aeschbach, D., Duffy, J. F., & Czeisler, C. A. (2015). Evening use of light-emitting eReaders negatively affects sleep, circadian timing, and next-morning alertness. PNAS, 112(4), 1232–1237.",
		"Drake, C., Roehrs, T., Shambroom, J., & Roth, T. (2013). Caffeine effects on sleep taken 0, 3, or 6 hours before going to bed. Journal of Clinical Sleep Medicine, 9(11), 1195–1200.",
		"Phillips, A. J. K., et al. (2017). Irregular sleep/wake patterns are associated with poorer academic performance and delayed circadian and sleep/wake timing. Scientific Reports, 7, 3216.",
		"Okano, K., Kaczmarzyk, J. R., Dave, N., Gabrieli, J. D. E., & Grossman, J. C. (2019). Sleep quality, duration, and consistency are associated with better academic performance in college students. npj Science of Learning, 4, 16.",
		"Cappuccio, F. P., et al. (2010). Sleep duration and all-cause mortality: a systematic review and meta-analysis of prospective studies. Sleep, 33(5), 585–592.",
	],
};

// Walkthroughs. Times and numbers follow the simulated week in Research page/concept-flows-scenarios.md.
export const flowA: Step[] = [
	{ img: a1, time: "7:50 am", title: "Today", text: "Before class: 3 h 49 m owed over the last 7 nights, and one plain reason why.", tap: { x: 158, y: 800, label: "Trends" } },
	{ img: a2, time: "7:51 am", title: "Last 7 nights", text: "Where the debt came from, night by night. Monday added the most; coffee hides it but doesn’t pay it back.", tap: { x: 197, y: 709, label: "Body clock" } },
	{ img: a3, time: "7:52 am", title: "Body clock", text: "Late is fine. The 9 am class is the clash: last night was 55 m past the window and 1 h short." },
	{ img: a4, time: "10:45 pm", title: "This evening", text: "1 h 40 m on screens since 8 pm, heart rate above normal, and the window opens at 12:30 am.", tap: { x: 197, y: 695, label: "Plan tonight" } },
	{ img: a5, time: "10:46 pm", title: "Tonight’s plan", text: "Four steps to lights out at 12:30 am: 7 h instead of 6, inside the user’s own window.", tap: { x: 197, y: 696, label: "Remind me at 11:30 pm" } },
];

export const flowB: Step[] = [
	{ img: b1, time: "4:12 pm", title: "Set a limit", text: "Instagram, 45 m a day. Each unlock asks a tougher question; after 12:30 am, late-night mode.", tap: { x: 197, y: 695, label: "Save limits" } },
	{ img: b2, time: "11:24 pm", title: "Limit reached", text: "Closing is the main button. Staying costs a question.", tap: { x: 197, y: 706, label: "Solve for 10 more minutes" } },
	{ img: b3, time: "11:26 pm", title: "Level 1 solved", text: "10 minutes unlocked. Close is still the first choice.", tap: { x: 197, y: 772, label: "Back to Instagram for 10 minutes" } },
	{ img: b4, time: "11:41 pm", title: "Wrong answer", text: "Not right, and that’s fine: no timer, no red, just try again." },
	{ img: b5, time: "12:20 am", title: "I need it", text: "A real reason gets 15 minutes with no puzzle, and shows in the morning summary as chosen.", tap: { x: 197, y: 707, label: "Unlock 15 minutes" } },
	{ img: b6, time: "1:12 am", title: "Late-night mode", text: "Level 4, twice as hard, with the cost in sleep: 10 more minutes is about 25 m less before the alarm.", tap: { x: 307, y: 75, label: "Close Instagram" } },
	{ img: b7, time: "7:51 am", title: "Last night", text: "Next morning: stopping at Level 4 kept about 25 m of sleep. The whole night, without blame." },
];
