// The five motion "feels" of <SectionIndex>. Same job each time (where am I on this long page, where are the sections,
// take me there); only the motion and what it says differ. Notes are shown on the /canvas previews.
export type Variant = "magnify" | "tape" | "thread" | "spring" | "quiet";

export interface VariantInfo {
	id: Variant;
	name: string;
	feel: string;
	why: string;
	watch: string;
	knobs: string;
}

export const VARIANTS: VariantInfo[] = [
	{
		id: "magnify",
		name: "Magnify",
		feel: "Precise. An instrument.",
		why: "The page's live /morii index. A dock-style lens follows scroll 1:1, so the rail is a map you're standing on. The name rolls like an odometer in the direction you move. All lines stay one grey; only their length changes. Hover the lines for every section name, click one to go there.",
		watch: "The lens moves on every scroll, so it's always a little busy in the corner of the eye.",
		knobs: "--lens (reach, lines), --plain-w / --sec-w / --you-w, ROLL, STAGGER",
	},
	{
		id: "tape",
		name: "Tape",
		feel: "Mechanical. A tape measure under a fixed needle.",
		why: "You stay still and the page passes under you: the marker never moves, the lines slide by. Section lines tick past the needle, which reads as distance travelled rather than position.",
		watch: "Shows only the nearby stretch, so you lose the whole-page overview. Best for very long pages.",
		knobs: "--c (lines visible each side), --gap, ticks (default 31)",
	},
	{
		id: "thread",
		name: "Thread",
		feel: "Calm. Reading progress.",
		why: "Lines you've read turn dark and a thread fills down the edge, so it answers 'how much is left?' at a glance. The name cross-fades instead of rolling: quieter, it's a progress bar first.",
		watch: "Nothing bulges, so the current spot is weaker than Magnify's. Relies on the head line + name.",
		knobs: "--plain-w / --sec-w / --you-w, --thread-w, FADE",
	},
	{
		id: "spring",
		name: "Spring",
		feel: "Alive. Playful, a little wet.",
		why: "The marker chases the scroll on a slightly underdamped spring (ratio ~0.65) and stretches with speed, so a flick feels physical and it settles with one soft overshoot. Lines nearby lean out as it passes.",
		watch: "Lags the scroll by design: wrong for 'precise', and the only one that needs a JS loop (runs only while moving).",
		knobs: "STIFF, DAMP, STRETCH, --near (reach)",
	},
	{
		id: "quiet",
		name: "Quiet",
		feel: "Out of the way until you want it.",
		why: "While you read it's a faint hairline with the sections dotted in. Scroll, hover or Tab and it wakes: lines grow out from where you are and all four section names appear as real links. It rests again 1s after you stop.",
		watch: "At rest the 'where am I' answer is faint. Waking on every scroll can flicker on short trackpad nudges.",
		knobs: "REST (ms before it sleeps), --wake-step (stagger), lengths",
	},
];
