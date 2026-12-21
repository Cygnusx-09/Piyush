// Dev tool, not shipped: paints the About page's flowers ahead of time, with the exact brush code of flower.ts
// (renderOneFlower and CONFIG copied unchanged), so the live page can draw them as plain images: no p5, no p5.brush,
// no painting on the visitor's main thread. Run by scripts/bake-flowers.cjs against the dev server; output: public/flowers/.
import p5 from "./p5-slim";
import * as brush from "p5.brush/dist/p5.brush.esm.js";

const CONFIG = {
	flowerSize: 400,
	petalCountMin: 3,
	petalCountMax: 16,
	layerDensity: 45,
	vertexDensity: 90,
	brushScale: 2,
};

/** Paints `count` flowers at `density` (2 = sharp on retina screens) and returns each as a WebP data URL. */
export function bakeFlowers(count: number, density = 2, quality = 0.9): Promise<string[]> {
	const c = CONFIG;
	(window as any).p5 = p5;
	return new Promise((done) => {
		new p5((p: any) => {
			brush.instance(p);

			function renderOneFlower(pg: any) {
				brush.load(pg);
				pg.clear();

				const pNum = p.floor(p.random(c.petalCountMin, c.petalCountMax));
				const wobble = p.random(1.0, 2.0);
				const pLen = p.random(20, 140);
				const fD = p.random(5, 25);
				const pSharp = p.random(0.4, 2.0);
				const fHue = (0 + p.random(-300 / 2, 300 / 2) + 360) % 360; // baseHue 0, hueSpread 300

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
						const r = (pLen * p.pow(p.abs(p.sin((pNum / 2) * angle)), pSharp) + fD) * (theta / c.layerDensity);
						brush.vertex(r * p.cos(angle), r * p.sin(angle));
					}
					brush.endShape(p.CLOSE);
				}

				brush.noField();
				brush.load();
				return pg.get();
			}

			p.setup = async () => {
				p.pixelDensity(density);
				p.createCanvas(10, 10, p.WEBGL);
				const prev = (window as any).__flowerBrushScale || 1;
				brush.scaleBrushes(1 / prev);
				brush.scaleBrushes(c.brushScale);
				(window as any).__flowerBrushScale = c.brushScale;
				p.colorMode(p.HSB, 360, 100, 100);
				p.angleMode(p.DEGREES);

				const pg = p.createGraphics(c.flowerSize, c.flowerSize, p.WEBGL);
				pg.colorMode(p.HSB, 360, 100, 100);
				pg.angleMode(p.DEGREES);
				const out: string[] = [];
				for (let i = 0; i < count; i++) {
					const img = renderOneFlower(pg);
					out.push(img.canvas.toDataURL("image/webp", quality));
					await new Promise((r) => setTimeout(r, 0));
				}
				pg.remove();
				p.remove();
				done(out);
			};
		});
	});
}
