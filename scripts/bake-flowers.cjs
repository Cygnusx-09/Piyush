// Bakes the About page's flower deck into public/flowers/ (see src/scripts/flower-bake.ts).
// Needs the dev server on :4321 and a real GPU (Chrome with D3D11): the brush is WebGL.
//   node scripts/bake-flowers.cjs [count=35] [quality=0.9]
const fs = require("fs");
const path = require("path");
const { chromium } = require("W:/Claude -Pro/Tangaliya Hand Draw/node_modules/playwright-core");

const COUNT = Number(process.argv[2] || 35);
const QUALITY = Number(process.argv[3] || 0.9);
const OUT = path.join(__dirname, "..", "public", "flowers");

(async () => {
	const b = await chromium.launch({
		executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
		args: ["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist"],
	});
	const p = await b.newPage({ deviceScaleFactor: 2 }); // the live deck is painted at the screen's density, 2 on retina: 800px images
	await p.goto("http://localhost:4321/about", { waitUntil: "networkidle" });
	const urls = await p.evaluate(
		async ([n, q]) => (await import("/src/scripts/flower-bake.ts")).bakeFlowers(n, 2, q),
		[COUNT, QUALITY],
	);
	fs.rmSync(OUT, { recursive: true, force: true });
	fs.mkdirSync(OUT, { recursive: true });
	let total = 0;
	urls.forEach((u, i) => {
		const buf = Buffer.from(u.split(",")[1], "base64");
		total += buf.length;
		fs.writeFileSync(path.join(OUT, `f-${String(i).padStart(2, "0")}.webp`), buf);
	});
	fs.writeFileSync(path.join(OUT, "count.json"), JSON.stringify({ count: urls.length }));
	console.log(`${urls.length} flowers, ${(total / 1024).toFixed(0)} KB total, avg ${(total / 1024 / urls.length).toFixed(0)} KB`);
	await b.close();
})();
