// node scripts/verify/verify.cjs <page> <widths,comma> [outDir]
// Builds nothing — run `npm run build` first. For each width: page errors, 4xx/5xx requests, broken images,
// page height, and (if outDir given) a full-page screenshot astro_<page>_<width>.png.
// SwiftShader tiles anything past 8192px in one capture, so shots are taken in 6000px slices and stitched with ffmpeg.
const fs = require("fs");
const { serveDist, launch } = require("./lib.cjs");
const [, , PAGE, WIDTHS, OUT] = process.argv;

(async () => {
	const srv = await serveDist(4391);
	const b = await launch({ gl: true });
	const report = { errors: [], bad: [] };
	for (const w of WIDTHS.split(",").map(Number)) {
		const pg = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: "reduce" });
		pg.on("pageerror", (e) => report.errors.push(`${w}: ${e.message}`));
		pg.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(srv.url)) report.bad.push(`${w}: ${r.status()} ${r.url()}`); });
		await pg.goto(`${srv.url}/${PAGE}`, { waitUntil: "networkidle" });
		await pg.evaluate(async () => { // load every lazy image
			for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
			window.scrollTo(0, 0);
			// lazy images hidden at this width (display:none) never load, so don't wait on them forever
			await Promise.race([
				Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))),
				new Promise((r) => setTimeout(r, 8000)),
			]);
		});
		const broken = await pg.evaluate(() => [...document.images].filter((i) => !i.naturalWidth && i.getClientRects().length).map((i) => i.currentSrc || i.src));
		broken.forEach((s) => report.bad.push(`${w}: broken image ${s}`));
		const h = await pg.evaluate(() => document.body.scrollHeight);
		report[`height_${w}`] = h;
		if (OUT) {
			fs.mkdirSync(OUT, { recursive: true });
			const parts = [];
			for (let y = 0, i = 0; y < h; y += 6000, i++) {
				const p = `${OUT}/_part_${PAGE}_${w}_${i}.png`;
				await pg.screenshot({ path: p, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(6000, h - y) } });
				parts.push(p);
			}
			require("child_process").execFileSync("ffmpeg", ["-v", "error", "-y", ...parts.flatMap((p) => ["-i", p]), "-filter_complex", `${parts.map((_, i) => `[${i}]`).join("")}vstack=inputs=${parts.length}`, `${OUT}/astro_${PAGE}_${w}.png`]);
			parts.forEach((p) => fs.unlinkSync(p));
		}
		await pg.close();
	}
	console.log(JSON.stringify(report, null, 1));
	await b.close(); srv.close();
})();
