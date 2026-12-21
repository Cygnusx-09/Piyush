// node scripts/verify/boxdiff.cjs <page> <width> [tolerancePx]
// Every text block and image, live Framer (F) vs dist/ (A), matched by text (or image order); prints only the ones
// that differ by more than the tolerance (default 3px) in x / y / w / h, plus page heights.
// Framer splits some text into per-letter spans (text effects); those fragments are skipped (≤ 2 chars).
const { FRAMER, serveDist, launch, settle } = require("./lib.cjs");
const [, , PAGE, W, TOL = 3] = process.argv;

const grab = () => {
	const r2 = (r) => [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)];
	const imgs = [...document.images].map((i) => r2(i.getBoundingClientRect())).filter((b) => b[2] > 0);
	const texts = [];
	const seen = new Set();
	const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	let n;
	while ((n = tw.nextNode())) {
		const t = n.textContent.replace(/\s+/g, " ").trim();
		if (t.length <= 2) continue;
		const e = n.parentElement;
		if (seen.has(e)) continue;
		seen.add(e);
		const r = e.getBoundingClientRect();
		if (r.width === 0) continue;
		const cs = getComputedStyle(e);
		texts.push({ t: t.slice(0, 40), box: r2(r), fs: cs.fontSize, look: `${cs.fontWeight} ${cs.fontStyle[0]} ${cs.color}` });
	}
	return { h: document.documentElement.scrollHeight, imgs, texts };
};

(async () => {
	const srv = await serveDist(4396);
	const b = await launch();
	const out = {};
	for (const [tag, base] of [["F", FRAMER], ["A", srv.url]]) {
		const pg = await b.newPage({ viewport: { width: +W, height: 900 }, reducedMotion: "reduce" });
		await pg.goto(`${base}/${PAGE}`, { waitUntil: "networkidle" });
		await settle(pg);
		await pg.evaluate(() => window.scrollTo(0, 0));
		await pg.waitForTimeout(500);
		out[tag] = await pg.evaluate(grab);
		await pg.close();
	}
	const { F, A } = out;
	console.log(`${PAGE} @${W}: height F ${F.h}  A ${A.h}  (Δ ${A.h - F.h})`);
	const bad = (f, a) => f.some((v, i) => Math.abs(v - a[i]) > TOL);
	const used = new Set();
	for (const f of F.texts) {
		const i = A.texts.findIndex((a, k) => !used.has(k) && (a.t.startsWith(f.t.slice(0, 25)) || f.t.startsWith(a.t.slice(0, 25))));
		if (i < 0) { console.log("  text missing in A:", f.t); continue; }
		used.add(i);
		const a = A.texts[i];
		if (bad(f.box, a.box) || f.fs !== a.fs) console.log(`  ${f.t.slice(0, 30).padEnd(31)} F ${JSON.stringify(f.box)} ${f.fs}  A ${JSON.stringify(a.box)} ${a.fs}`);
		if (process.env.LOOK && f.look !== a.look) console.log(`  LOOK ${f.t.slice(0, 30).padEnd(31)} F ${f.look}  A ${a.look}`);
	}
	if (F.imgs.length !== A.imgs.length) console.log(`  image count F ${F.imgs.length} A ${A.imgs.length}`);
	F.imgs.forEach((f, i) => { const a = A.imgs[i]; if (a && bad(f, a)) console.log(`  img ${i}  F ${JSON.stringify(f)}  A ${JSON.stringify(a)}`); });
	await b.close(); srv.close();
})();
