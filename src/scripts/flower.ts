// Generative flower trail — ported from Framer's flower/Flower_p5.tsx.
// Values are the ones the live About page instance used, not the code defaults.
import p5 from "./p5-slim";
import * as brush from "p5.brush/dist/p5.brush.esm.js";

const CONFIG = {
	bgColor: "#ffffff",
	baseHue: 0,
	hueSpread: 300,
	flowerSize: 400,
	deckSize: 35,
	petalCountMin: 3,
	petalCountMax: 16,
	layerDensity: 45,
	vertexDensity: 90,
	brushScale: 2,
	spacing: 200, // px the pointer must travel before a new flower
	maxStamps: 24,
	bloomSpeed: 600,
	holdTime: 1000,
	fadeTime: 1500,
};

type Stamp = { img: any; x: number; y: number; bornAt: number; rot: number };

/** `allow(e)` (optional) decides per pointer event whether it may plant a flower; default: always. */
export function startFlowers(host: HTMLElement, allow: (e: PointerEvent) => boolean = () => true) {
	const c = CONFIG;
	(window as any).p5 = p5; // p5.brush looks up the active instance via window.p5

	const sketch = (p: any) => {
		brush.instance(p);

		const deck: any[] = [];
		const stamps: Stamp[] = [];
		let lastX = -999;
		let lastY = -999;

		function renderOneFlower(pg: any) {
			brush.load(pg);
			pg.clear();

			const pNum = p.floor(p.random(c.petalCountMin, c.petalCountMax));
			const wobble = p.random(1.0, 2.0);
			const pLen = p.random(20, 140);
			const fD = p.random(5, 25);
			const pSharp = p.random(0.4, 2.0);
			const fHue =
				c.hueSpread >= 360
					? p.random(360)
					: (c.baseHue + p.random(-c.hueSpread / 2, c.hueSpread / 2) + 360) % 360;

			pg.rotate(p.random(360));
			brush.wiggle(wobble);

			for (let theta = c.layerDensity; theta > 0; theta -= 4) {
				const baseBright = p.map(theta, 0, c.layerDensity, 20, 100);
				const baseSat = p.map(theta, 0, c.layerDensity, 100, 60);
				const hue = (fHue + p.random(-25, 25) + 360) % 360;
				const sat = p.constrain(baseSat + p.random(-10, 10), 0, 100);
				const bright = p.constrain(baseBright + p.random(-10, 10), 0, 100);

				brush.set("charcoal", p.color(hue, sat, bright), p.random(0.8, 2.5));
				brush.noFill();
				brush.beginShape();
				for (let phi = 0; phi < c.vertexDensity; phi += 2) {
					const angle = (phi * 360) / c.vertexDensity;
					const r =
						(pLen * p.pow(p.abs(p.sin((pNum / 2) * angle)), pSharp) + fD) *
						(theta / c.layerDensity);
					brush.vertex(r * p.cos(angle), r * p.sin(angle));
				}
				brush.endShape(p.CLOSE);
			}

			brush.noField();
			brush.load();
			return pg.get();
		}

		// Build the deck in the background; interaction starts after the first flower,
		// so there's no loading counter to wait on.
		async function buildDeck() {
			const pg = p.createGraphics(c.flowerSize, c.flowerSize, p.WEBGL);
			pg.colorMode(p.HSB, 360, 100, 100);
			pg.angleMode(p.DEGREES);
			for (let i = 0; i < c.deckSize; i++) {
				deck.push(renderOneFlower(pg));
				await new Promise((r) => setTimeout(r, 0));
			}
			pg.remove();
		}

		function spawn(x: number, y: number) {
			if (deck.length === 0) return;
			if (p.dist(x, y, lastX, lastY) <= c.spacing) return;
			lastX = x;
			lastY = y;
			stamps.push({
				img: p.random(deck),
				x: x - p.width / 2,
				y: y - p.height / 2,
				bornAt: p.millis(),
				rot: p.random(360),
			});
			if (stamps.length > c.maxStamps) stamps.shift();
			p.loop();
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
			buildDeck();
		};

		p.draw = () => {
			p.background(c.bgColor);
			const t = p.millis();
			const life = c.bloomSpeed + c.holdTime + c.fadeTime;

			for (let i = stamps.length - 1; i >= 0; i--) {
				const f = stamps[i];
				const age = t - f.bornAt;
				let alpha = 100;
				let scale = 1;

				if (age < c.bloomSpeed) {
					const e = 1 - Math.pow(1 - age / c.bloomSpeed, 3); // ease-out cubic
					alpha = e * 100;
					scale = 0.4 + e * 0.6;
				} else if (age < c.bloomSpeed + c.holdTime) {
					// hold
				} else if (age < life) {
					const k = (age - c.bloomSpeed - c.holdTime) / c.fadeTime;
					const e = k * k; // ease-in quad
					alpha = 100 - e * 100;
					scale = 1 - e;
				} else {
					stamps.splice(i, 1);
					continue;
				}

				p.push();
				p.tint(360, 0, 100, alpha);
				p.translate(f.x, f.y);
				p.rotate(f.rot);
				p.scale(scale);
				p.image(f.img, 0, 0);
				p.pop();
			}

			if (stamps.length === 0) p.noLoop();
		};

		p.windowResized = () => {
			p.resizeCanvas(host.clientWidth, host.clientHeight);
			p.redraw();
		};

		// Canvas is pointer-events:none so links stay clickable and touch scroll
		// stays native; listen on window instead of p5's canvas handlers.
		window.addEventListener("pointermove", (e) => allow(e) && spawn(e.clientX, e.clientY), { passive: true });
		window.addEventListener("pointerdown", (e) => allow(e) && spawn(e.clientX, e.clientY), { passive: true });
	};

	return new p5(sketch, host);
}
