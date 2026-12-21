// Lab's cursor line ripples like a signal, then goes flat again (Piyush's pick E from ../lab-animation-options.html).
// Drawn per frame: Safari can't animate a path's shape in CSS. The arrow's nudge is in nav-icons.css (te-prompt, --wave).

// Eyeball-tunable
export const WAVE = 1000; // ms, the whole ripple (keep --wave in nav-icons.css the same, and PLAY in nav-pill.ts longer)
const HEIGHT = 3; // how high it swells, in icon units (the icon is 24)
const RIPPLES = 0.85; // how many waves fit on the line
const PASSES = 2; // how many waves run through it
const WAIT = 0.08; // part of the time it stays flat, while the arrow starts

const FLAT = "M12 19h8"; // as drawn in components/nav-icons.ts
const POINTS = 24;
const run = new WeakMap<Element, number>();

export function ripple(line: SVGPathElement) {
	cancelAnimationFrame(run.get(line) ?? 0);
	const from = performance.now();
	const frame = (now: number) => {
		const k = Math.max(0, (now - from) / WAVE - WAIT) / (1 - WAIT);
		if (k >= 1) return line.setAttribute("d", FLAT);
		const swell = HEIGHT * Math.sin(Math.PI * k) ** 1.2; // rises, then dies down
		let d = "";
		for (let i = 0; i <= POINTS; i++) {
			const u = i / POINTS;
			const y = 19 - swell * Math.sin(Math.PI * u) * Math.sin(2 * Math.PI * (RIPPLES * u - PASSES * k)); // both ends stay put
			d += `${i ? "L" : "M"}${(12 + 8 * u).toFixed(2)} ${y.toFixed(2)}`;
		}
		line.setAttribute("d", d);
		run.set(line, requestAnimationFrame(frame));
	};
	run.set(line, requestAnimationFrame(frame));
}
