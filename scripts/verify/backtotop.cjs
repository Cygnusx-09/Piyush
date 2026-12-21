// node scripts/verify/backtotop.cjs <page>
// Wheel-scrolls to the bottom like a user, clicks "Back to top", and checks Lenis lands on the hero (first element with an id inside main).
// Real Chrome only — under SwiftShader flags Lenis undershoots (harness timing, not a site bug).
const { serveDist, launch } = require("./lib.cjs");
const PAGE = process.argv[2];

(async () => {
	const srv = await serveDist(4396);
	const b = await launch();
	const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
	await pg.goto(`${srv.url}/${PAGE}`, { waitUntil: "networkidle" });
	const lenis = await pg.evaluate(() => document.documentElement.classList.contains("lenis"));
	for (let i = 0; i < 60; i++) { await pg.mouse.wheel(0, 400); await pg.waitForTimeout(40); }
	await pg.waitForTimeout(2000);
	const before = await pg.evaluate(() => Math.round(scrollY));
	await pg.click("text=Back to top");
	await pg.waitForTimeout(3000);
	const r = await pg.evaluate(() => {
		const href = [...document.querySelectorAll("a")].find((a) => a.textContent.trim() === "Back to top").getAttribute("href");
		const hero = document.querySelector(href);
		return { target: href, after: Math.round(scrollY), heroTop: Math.round(hero.getBoundingClientRect().top + scrollY) };
	});
	console.log(JSON.stringify({ lenis, before, ...r, ok: Math.abs(r.after - r.heroTop) <= 2 }));
	await b.close(); srv.close();
})();
