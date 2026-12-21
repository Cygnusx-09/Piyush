// The About flowers without p5 (FLOWER_MODE "baked", 2026-12-21: "too laggy, make it faster, change nothing you can see").
// Same deck, same stamping as flower.ts: the 35 flowers are painted ahead of time by the same brush code
// (scripts/bake-flowers.cjs → public/flowers/) and drawn here with a plain 2D canvas. Bloom, hold, fade, spacing,
// rotation and the 24-stamp cap are flower.ts's numbers. Nothing is painted on the visitor's main thread, and
// p5 + p5.brush are never downloaded.

const CONFIG = {
	flowerSize: 400, // CSS px a flower is drawn at (the images are 800 for retina)
	spacing: 200,
	maxStamps: 24,
	bloomSpeed: 600,
	holdTime: 1000,
	fadeTime: 1500,
};
const DIR = "/flowers/";

type Stamp = { img: ImageBitmap; x: number; y: number; bornAt: number; rot: number };

export function startFlowers(host: HTMLElement, allow: (e: PointerEvent) => boolean = () => true) {
	const c = CONFIG;
	const canvas = document.createElement("canvas");
	canvas.style.cssText = "display:block;width:100%;height:100%";
	host.append(canvas);
	const ctx = canvas.getContext("2d")!;
	let dpr = 1;
	const size = () => {
		dpr = Math.min(devicePixelRatio, 2);
		canvas.width = Math.round(host.clientWidth * dpr);
		canvas.height = Math.round(host.clientHeight * dpr);
	};
	size();

	// the deck arrives in the background, decoded off the main thread; stamping starts with the first one in
	const deck: ImageBitmap[] = [];
	fetch(DIR + "count.json")
		.then((r) => r.json())
		.then(({ count }: { count: number }) => {
			const order = Array.from({ length: count }, (_, i) => i).sort(() => Math.random() - 0.5);
			for (const i of order)
				fetch(`${DIR}f-${String(i).padStart(2, "0")}.webp`)
					.then((r) => r.blob())
					.then((b) => createImageBitmap(b))
					.then((bmp) => deck.push(bmp))
					.catch(() => {});
		})
		.catch(() => {});

	const stamps: Stamp[] = [];
	let lastX = -999;
	let lastY = -999;
	let running = false;

	function spawn(x: number, y: number) {
		if (deck.length === 0) return;
		if (Math.hypot(x - lastX, y - lastY) <= c.spacing) return;
		lastX = x;
		lastY = y;
		stamps.push({ img: deck[(Math.random() * deck.length) | 0], x, y, bornAt: performance.now(), rot: Math.random() * Math.PI * 2 });
		if (stamps.length > c.maxStamps) stamps.shift();
		if (!running) {
			running = true;
			requestAnimationFrame(draw);
		}
	}

	function draw() {
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height); // the page's white shows through, as p5's background(#fff) did
		const t = performance.now();
		const life = c.bloomSpeed + c.holdTime + c.fadeTime;
		for (let i = stamps.length - 1; i >= 0; i--) {
			const f = stamps[i];
			const age = t - f.bornAt;
			let alpha = 1;
			let scale = 1;
			if (age < c.bloomSpeed) {
				const e = 1 - Math.pow(1 - age / c.bloomSpeed, 3); // ease-out cubic
				alpha = e;
				scale = 0.4 + e * 0.6;
			} else if (age < c.bloomSpeed + c.holdTime) {
				// hold
			} else if (age < life) {
				const k = (age - c.bloomSpeed - c.holdTime) / c.fadeTime;
				const e = k * k; // ease-in quad
				alpha = 1 - e;
				scale = 1 - e;
			} else {
				stamps.splice(i, 1);
				continue;
			}
			// newest last in the array, drawn first: the same back-to-front order as flower.ts's loop
			const s = scale * dpr;
			ctx.setTransform(Math.cos(f.rot) * s, Math.sin(f.rot) * s, -Math.sin(f.rot) * s, Math.cos(f.rot) * s, f.x * dpr, f.y * dpr);
			ctx.globalAlpha = alpha;
			ctx.drawImage(f.img, -c.flowerSize / 2, -c.flowerSize / 2, c.flowerSize, c.flowerSize);
		}
		ctx.globalAlpha = 1;
		if (stamps.length) requestAnimationFrame(draw);
		else running = false; // only animate while flowers are alive
	}

	addEventListener("resize", () => {
		size();
		if (!running && stamps.length) requestAnimationFrame(draw);
	});
	// the canvas is pointer-events:none (links stay clickable, touch scroll stays native): listen on window
	addEventListener("pointermove", (e) => allow(e) && spawn(e.clientX, e.clientY), { passive: true });
	addEventListener("pointerdown", (e) => allow(e) && spawn(e.clientX, e.clientY), { passive: true });
}
