// Flower trail, "grow" mode: no pre-rendered deck. Each flower is drawn live,
// one charcoal ring at a time, into its own off-screen layer (framebuffer).
// The screen is rebuilt from the layers every frame, so each flower can hold
// and then fade on its own without touching its neighbours.
// Its form comes from the gesture that made it (speed, direction, pause).
// Switch back to the stamp version with FLOWER_MODE in about.astro.
import p5 from "./p5-slim";
import * as brush from "p5.brush/dist/p5.brush.esm.js";

const CONFIG = {
	bgColor: "#ffffff",
	baseHue: 0,
	hueSpread: 300,
	petalCountMin: 3,
	petalCountMax: 16,
	layerDensity: 45, // rings = layerDensity / 4
	vertexDensity: 90,
	brushScale: 2,
	spacing: 200, // px the pointer must travel before a new flower
	framesPerRing: 2, // growth speed: lower = faster bloom
	growFrom: "center" as "center" | "edge", // center = bud opens outward; edge = drawn outside-in
	holdTime: 4000, // ms a finished flower stays fully visible
	fadeFrames: 20, // frames to fade a flower out (~60fps → 20 ≈ 0.33s)
	maxFlowers: 30, // over this, the oldest starts fading early (caps GPU memory)
};

// Gesture → form. Tune by eye.
const GESTURE = {
	speedSlow: 0.2, // px/ms — at or below: round petals
	speedFast: 2.5, // px/ms — at or above: spiky petals
	sharpRound: 0.4,
	sharpSpiky: 2.0,
	pauseMax: 1200, // ms of stillness that gives the biggest flower
	lenSmall: 30,
	lenBig: 140,
};

type Flower = {
	x: number;
	y: number;
	rot: number;
	hue: number;
	pNum: number;
	pLen: number;
	fD: number;
	pSharp: number;
	wobble: number;
	theta: number; // next ring to draw (1 = core … layerDensity = outermost)
	tick: number;
	grownAt: number; // ms when the last ring landed, 0 while growing
	fadeFrame: number;
	layer: any; // p5.Framebuffer, sized to fit the flower
};

export function startFlowers(host: HTMLElement) {
	const c = CONFIG;
	const g = GESTURE;
	(window as any).p5 = p5; // p5.brush looks up the active instance via window.p5

	const sketch = (p: any) => {
		brush.instance(p);

		const flowers: Flower[] = [];
		let lastX = -999;
		let lastY = -999;

		// Pointer state for the gesture mapping
		let prevX = 0;
		let prevY = 0;
		let prevT = 0;
		let speed = 0; // smoothed px/ms
		let stillSince = performance.now();

		function spawn(x: number, y: number, dir: number, pause: number) {
			const k = p.constrain(p.map(speed, g.speedSlow, g.speedFast, 0, 1), 0, 1);
			const size = p.constrain(pause / g.pauseMax, 0, 1);
			const pLen = p.lerp(g.lenSmall, g.lenBig, size) * p.random(0.85, 1.15);
			const fD = p.random(5, 25);
			const side = Math.ceil(((pLen + fD) * 1.15 + 20) * 2); // outer ring + stroke/wobble margin

			// Too many alive: send the oldest still-holding flower straight to its fade
			if (flowers.length >= c.maxFlowers) {
				const oldest = flowers.find((f) => f.grownAt);
				if (oldest) oldest.grownAt = -Infinity;
			}

			flowers.push({
				x: x - p.width / 2,
				y: y - p.height / 2,
				rot: p.degrees(dir) + p.random(-20, 20),
				hue:
					c.hueSpread >= 360
						? p.random(360)
						: (c.baseHue + p.random(-c.hueSpread / 2, c.hueSpread / 2) + 360) % 360,
				pNum: p.floor(p.random(c.petalCountMin, c.petalCountMax)),
				pLen,
				fD,
				pSharp: p.lerp(g.sharpRound, g.sharpSpiky, k),
				wobble: p.random(1.0, 2.0),
				// Same ring set either way (45, 41 … 5, 1), only the order changes
				theta: c.growFrom === "center" ? c.layerDensity % 4 || 4 : c.layerDensity,
				tick: 0,
				grownAt: 0,
				fadeFrame: 0,
				layer: p.createFramebuffer({ width: side, height: side }),
			});
			p.loop();
		}

		function drawRing(f: Flower) {
			const theta = f.theta;
			const baseBright = p.map(theta, 0, c.layerDensity, 20, 100);
			const baseSat = p.map(theta, 0, c.layerDensity, 100, 60);
			const hue = (f.hue + p.random(-25, 25) + 360) % 360;
			const sat = p.constrain(baseSat + p.random(-10, 10), 0, 100);
			const bright = p.constrain(baseBright + p.random(-10, 10), 0, 100);

			// Draw into the flower's own layer, centred on its origin
			f.layer.begin();
			brush.load(f.layer);
			p.push();
			p.rotate(f.rot);
			brush.wiggle(f.wobble);
			brush.set("charcoal", p.color(hue, sat, bright), p.random(0.8, 2.5));
			brush.noFill();
			brush.beginShape();
			for (let phi = 0; phi < c.vertexDensity; phi += 2) {
				const angle = (phi * 360) / c.vertexDensity;
				const r =
					(f.pLen * p.pow(p.abs(p.sin((f.pNum / 2) * angle)), f.pSharp) + f.fD) *
					(theta / c.layerDensity);
				brush.vertex(r * p.cos(angle), r * p.sin(angle));
			}
			brush.endShape(p.CLOSE);
			brush.noField();
			p.pop();
			f.layer.end();
			brush.load(); // back to the main canvas
		}

		p.setup = () => {
			p.pixelDensity(Math.min(window.devicePixelRatio, 2));
			p.createCanvas(host.clientWidth, host.clientHeight, p.WEBGL);

			// scaleBrushes() multiplies a global; undo any previous scale (HMR remounts).
			const prev = (window as any).__flowerBrushScale || 1;
			brush.scaleBrushes(1 / prev);
			brush.scaleBrushes(c.brushScale);
			(window as any).__flowerBrushScale = c.brushScale;

			p.colorMode(p.HSB, 360, 100, 100);
			p.angleMode(p.DEGREES);
			p.imageMode(p.CENTER);
			p.background(c.bgColor);
			p.noLoop(); // only animate while flowers are alive
		};

		p.draw = () => {
			const now = p.millis();

			// Grow: add the next ring to each unfinished flower's layer
			for (const f of flowers) {
				if (f.grownAt || f.tick++ % c.framesPerRing !== 0) continue;
				drawRing(f);
				f.theta += c.growFrom === "center" ? 4 : -4;
				if (f.theta <= 0 || f.theta > c.layerDensity) f.grownAt = now;
			}

			// Compose: rebuild the screen from the layers, oldest at the back
			p.background(c.bgColor);
			for (let i = flowers.length - 1; i >= 0; i--) {
				const f = flowers[i];
				if (f.grownAt && now - f.grownAt >= c.holdTime && ++f.fadeFrame > c.fadeFrames) {
					f.layer.remove();
					flowers.splice(i, 1);
				}
			}
			for (const f of flowers) {
				const k = f.fadeFrame / c.fadeFrames; // 0 → 1 over the fade
				p.push();
				p.colorMode(p.RGB, 255); // explicit alpha range; HSB mode's alpha max is ambiguous
				p.tint(255, (1 - k * k) * 255); // ease-in: lingers, then drops away
				p.image(f.layer, f.x, f.y);
				p.pop();
			}

			if (flowers.length === 0) p.noLoop(); // sleep until the next flower
		};

		p.windowResized = () => {
			p.resizeCanvas(host.clientWidth, host.clientHeight);
			p.background(c.bgColor);
		};

		// Canvas is pointer-events:none so links stay clickable and touch scroll
		// stays native; listen on window instead of p5's canvas handlers.
		window.addEventListener(
			"pointermove",
			(e) => {
				const now = performance.now();
				const dt = Math.max(now - prevT, 1);
				const dx = e.clientX - prevX;
				const dy = e.clientY - prevY;
				const pause = dt > 120 ? dt : now - stillSince; // stillness before this move
				speed = speed * 0.8 + (Math.hypot(dx, dy) / dt) * 0.2;
				if (dt > 120) stillSince = now;
				prevX = e.clientX;
				prevY = e.clientY;
				prevT = now;

				if (p.dist(e.clientX, e.clientY, lastX, lastY) <= c.spacing) return;
				lastX = e.clientX;
				lastY = e.clientY;
				spawn(e.clientX, e.clientY, Math.atan2(dy, dx), pause > 120 ? pause : 0);
			},
			{ passive: true },
		);
		window.addEventListener(
			"pointerdown",
			(e) => {
				// A tap is a deliberate pause: big, round flower
				speed = 0;
				lastX = e.clientX;
				lastY = e.clientY;
				spawn(e.clientX, e.clientY, p.random(p.TWO_PI), g.pauseMax);
			},
			{ passive: true },
		);
	};

	return new p5(sketch, host);
}
