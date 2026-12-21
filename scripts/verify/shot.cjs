// node scripts/verify/shot.cjs <framer|local> <page> <width> <docY> <out.png> [height=900]
// Normal-viewport screenshot with the document scrolled to docY. Use this (not full-page captures) to compare
// a region against live Framer — Framer re-lays out when the viewport is resized to the page height.
const { FRAMER, serveDist, launch } = require("./lib.cjs");
const [, , SRC, PAGE, W, Y, OUT, H = 900] = process.argv;

(async () => {
	const srv = SRC === "local" ? await serveDist(4397) : null;
	const b = await launch();
	const pg = await b.newPage({ viewport: { width: +W, height: +H }, reducedMotion: "reduce" });
	await pg.goto(`${srv ? srv.url : FRAMER}/${PAGE}`, { waitUntil: "networkidle" });
	await pg.evaluate((y) => window.scrollTo(0, y), +Y);
	await pg.waitForTimeout(1200);
	await pg.screenshot({ path: OUT });
	await b.close(); srv?.close();
})();
