// node scripts/verify/rects.cjs <page> <width> [snipsJson]
// For each text snippet: the box [x, y, w, h, fontSize] of the element holding it, on live Framer (F) vs dist/ (A).
// Set SETTLE=1 to scroll the page through first (needed on pages with Framer appear-effects, e.g. branding).
// Note: Framer boxes are the text element; ours may include padding — compare text, not chrome.
const fs = require("fs"), path = require("path");
const { FRAMER, serveDist, launch, settle } = require("./lib.cjs");
const [, , PAGE, W, SNIPS = path.join(__dirname, "snips", `${process.argv[2]}.json`)] = process.argv;
const snips = JSON.parse(fs.readFileSync(SNIPS, "utf8"));

(async () => {
	const srv = await serveDist(4393);
	const b = await launch();
	const out = {};
	for (const [tag, base] of [["F", FRAMER], ["A", srv.url]]) {
		const pg = await b.newPage({ viewport: { width: +W, height: 900 }, reducedMotion: "reduce" });
		await pg.goto(`${base}/${PAGE}`, { waitUntil: "networkidle" });
		if (process.env.SETTLE) await settle(pg);
		out[tag] = await pg.evaluate((snips) => snips.map((s) => {
			const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
			let n, hit = null;
			while ((n = tw.nextNode())) {
				if (n.parentElement.getBoundingClientRect().width > 0 && n.textContent.replace(/\s+/g, " ").includes(s)) { hit = n.parentElement; break; }
			}
			if (!hit) return null;
			const e = hit.closest("p,li,h1,h2,h3,span,a") || hit;
			const r = e.getBoundingClientRect();
			return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height), getComputedStyle(e).fontSize];
		}), snips);
		await pg.close();
	}
	snips.forEach((s, i) => console.log(s.slice(0, 22).padEnd(23), "F", JSON.stringify(out.F[i]), " A", JSON.stringify(out.A[i])));
	await b.close(); srv.close();
})();
