// node scripts/verify/textcheck.cjs <page>
// Every line of live Framer's rendered text must appear in the built page (whitespace-normalised).
// FIXES lists the typo fixes we made on purpose; they're applied to the Framer side before comparing.
const { FRAMER, serveDist, launch } = require("./lib.cjs");
const PAGE = process.argv[2];
const FIXES = [
	// sukhisoul
	["Useability", "Usability"], ["and them iterating", "and then iterating"], ["no clear way in", "No clear way in"],
	["No Proper undo", "No proper undo"], ["ongoing. this flow", "ongoing. This flow"], ["Will update soon !", "Will update soon!"],
	["checkout the", "check out the"],
	// branding
	["Surbhi Bakery", "Surabhi Bakery"], ["bakeries..", "bakeries."],
	// crd (Framer also splits the abstract mid-sentence: "markets and / information" — joined in our copy)
	// okcupid
	["Okcupid App", "OkCupid App"], ["User intreview", "User interview"], ["Usuability", "Usability"],
	["with shepards", "with shepherds"], ["understaind the", "understanding the"], ["markets and \ninformation", "markets and information"],
];
const norm = (s) => s.replace(/­/g, "").replace(/\s+/g, " ").trim(); // soft hyphens are invisible

(async () => {
	const srv = await serveDist(4395);
	const b = await launch();
	const text = async (url) => {
		const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
		await pg.goto(url, { waitUntil: "networkidle" });
		await pg.waitForTimeout(3000); // let Framer's text effects finish
		const t = await pg.evaluate(() => document.body.innerText);
		await pg.close();
		return t;
	};
	let F = await text(`${FRAMER}/${PAGE}`);
	const A = norm(await text(`${srv.url}/${PAGE}`));
	for (const [from, to] of FIXES) F = F.split(from).join(to);
	const lines = [...new Set(F.split("\n").map(norm).filter((l) => l.length > 1))];
	const missing = lines.filter((l) => !A.includes(l));
	console.log(`${PAGE}: ${lines.length} Framer lines, ${missing.length} missing`, missing.length ? JSON.stringify(missing, null, 1) : "");
	await b.close(); srv.close();
})();
