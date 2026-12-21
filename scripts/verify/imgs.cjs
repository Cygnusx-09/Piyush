// node scripts/verify/imgs.cjs <page> <width> [y0] [y1]
// Every visible image's box [x, y, w, h] between document y0 and y1, live Framer (F) vs dist/ (A).
// Set SETTLE=1 on pages with Framer appear-effects, or F shows images mid-animation.
// Branding at narrow widths: some F images never settle (live Framer bug, see SESSIONS.md 2026-11-13).
const { FRAMER, serveDist, launch, settle } = require("./lib.cjs");
const [, , PAGE, W, Y0 = 0, Y1 = 1e6] = process.argv;

(async () => {
	const srv = await serveDist(4394);
	const b = await launch();
	for (const [tag, base] of [["F", FRAMER], ["A", srv.url]]) {
		const pg = await b.newPage({ viewport: { width: +W, height: 900 }, reducedMotion: "reduce" });
		await pg.goto(`${base}/${PAGE}`, { waitUntil: "networkidle" });
		if (process.env.SETTLE) await settle(pg);
		const r = await pg.evaluate(([y0, y1]) => [...document.images]
			.map((i) => { const r = i.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; })
			.filter((r) => r[2] > 0 && r[1] >= y0 && r[1] <= y1), [+Y0, +Y1]);
		console.log(tag, JSON.stringify(r));
		await pg.close();
	}
	await b.close(); srv.close();
})();
