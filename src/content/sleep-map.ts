// Causal loop diagram from the jury deck, slide 11 (hand-drawn, team of five).
// Transcribed "as drawn": colour and sign are what the pen shows, not yet our
// interpretation. Links marked `unsure` need the team to confirm before we
// compute loops (R/B) from them.
//
// Positions: 0–1000 × 0–620, matching where each variable sits on the paper.

export type Ink = "red" | "green" | "dark";
export type Mark = "+" | "-" | "x" | null; // "x" = drawn as ✗ — meaning to confirm

export interface Variable {
	id: string;
	label: string;
	x: number;
	y: number;
	goal?: boolean; // the thermometer in the middle
	stock?: boolean; // drawn boxed
	/** Lists written beside the variable on the paper. */
	notes?: { heading: string; items: string[] }[];
}

export interface Link {
	from: string;
	to: string;
	ink: Ink;
	mark: Mark;
	label?: string;
	both?: boolean; // arrowheads at both ends
	unsure?: string; // what we couldn't read
}

export const variables: Variable[] = [
	{ id: "sleep", label: "Adequate sleep", x: 500, y: 300, goal: true },
	{
		id: "hormonal",
		label: "Hormonal rhythm stability",
		x: 520,
		y: 118,
		notes: [
			{ heading: "Supports it", items: ["Morning sunlight", "Consistent sleep timing", "Physical exercise", "Calm pre-sleep rituals", "Balanced nutrition"] },
			{ heading: "Disrupts it", items: ["Stress hormone activation", "Late caffeine", "Irregular daily routine", "Night emotional stimulation"] },
		],
	},
	{
		id: "fatigue",
		label: "Fatigue accumulation",
		x: 190,
		y: 220,
		notes: [
			{ heading: "Builds it", items: ["High workload", "Emotional stress", "Screen overuse", "Inactivity"] },
			{ heading: "Clears it", items: ["Deep, restorative sleep", "Short naps", "Relaxation", "Physical recovery"] },
		],
	},
	{
		id: "digital",
		label: "Digital engagement dependency",
		x: 840,
		y: 200,
		stock: true,
		notes: [{ heading: "Levers", items: ["Screen-time control", "Offline hobbies", "Social boundaries", "Sleep tech", "Sleep awareness"] }],
	},
	{
		id: "academic",
		label: "Academic pressure load",
		x: 200,
		y: 490,
		notes: [
			{ heading: "Builds it", items: ["Deadline clustering", "Competition", "Parental expectations", "Placement anxiety", "Projects"] },
			{ heading: "Eases it", items: ["Task distribution", "Faculty flexibility", "Counselling"] },
		],
	},
	{ id: "level", label: "Adequate sleep level", x: 480, y: 500 },
	{ id: "lifestyle", label: "Unrealistic lifestyle", x: 680, y: 560 },
	{
		id: "selfreg",
		label: "Self-regulation capacity",
		x: 870,
		y: 460,
		notes: [{ heading: "Built by", items: ["Time management", "Discipline building", "Sleep awareness", "Emotional coping"] }, { heading: "Worn down by", items: ["Irregular lifestyle"] }],
	},
];

export const links: Link[] = [
	{ from: "fatigue", to: "hormonal", ink: "red", mark: "x", label: "Mental stress" },
	{ from: "academic", to: "hormonal", ink: "red", mark: "x", label: "Anxiety / stress" },
	{ from: "fatigue", to: "sleep", ink: "red", mark: "+", both: true, unsure: "Two-headed, one sign. Sign reads as +; more sleep should mean less fatigue (−)." },
	{ from: "academic", to: "fatigue", ink: "red", mark: "+", both: true },
	{ from: "hormonal", to: "sleep", ink: "green", mark: null, both: true },
	{ from: "sleep", to: "level", ink: "green", mark: null, both: true },
	{ from: "academic", to: "level", ink: "green", mark: null, label: "Task distribution, faculty flexibility, counselling", unsure: "Is this the lever path (green) and the red one below the effect of pressure?" },
	{ from: "level", to: "academic", ink: "red", mark: "+", unsure: "The + could belong to the long curve that also ends here." },
	{ from: "hormonal", to: "academic", ink: "red", mark: "+", label: "Dietary imbalance", unsure: "Long curve from the 'disrupts' list to academic pressure; start point unclear." },
	{ from: "hormonal", to: "digital", ink: "dark", mark: null, both: true, label: "Over-stimulation" },
	{ from: "digital", to: "sleep", ink: "red", mark: "-" },
	{ from: "digital", to: "lifestyle", ink: "red", mark: "+" },
	{ from: "digital", to: "selfreg", ink: "red", mark: null, both: true },
	{ from: "hormonal", to: "selfreg", ink: "dark", mark: "-", unsure: "The − sits between two arrowheads; could belong to the green line instead." },
	{ from: "selfreg", to: "hormonal", ink: "green", mark: null },
	{ from: "selfreg", to: "sleep", ink: "green", mark: "+", label: "Routine stabilisation" },
	{ from: "lifestyle", to: "selfreg", ink: "red", mark: null, label: "Bad influence", unsure: "Drawn as a plain line, no arrowhead." },
	{ from: "selfreg", to: "lifestyle", ink: "green", mark: null, label: "Good influence", unsure: "Drawn as a plain line, no arrowhead." },
];

/** Free labels on the paper that aren't variables. */
export const annotations = [
	{ text: "Routine regulation", x: 330, y: 168 },
	{ text: "Hormonal instability", x: 700, y: 60 },
	{ text: "Routine disruption", x: 890, y: 608 },
];
