// Shared bits for the verify scripts: headless system Chrome + a tiny static server for dist/.
const http = require("http"), fs = require("fs"), path = require("path");

// playwright-core isn't a dependency of this repo; we borrow the copy installed in the Tangaliya Hand Draw project.
const PW = "W:/Claude -Pro/Tangaliya Hand Draw/node_modules/playwright-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const DIST = path.resolve(__dirname, "../../dist");
const FRAMER = "https://work-piyush.framer.website";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg" };

/** Serve dist/ on `port`; resolves to { url, close }. Run `npm run build` first. */
function serveDist(port) {
	if (!fs.existsSync(DIST)) throw new Error("dist/ not found — run `npm run build` first");
	const server = http.createServer((req, res) => {
		let p = path.join(DIST, decodeURIComponent(req.url.split("?")[0]));
		if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
		if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); }
		res.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" });
		res.end(fs.readFileSync(p));
	});
	return new Promise((r) => server.listen(port, () => r({ url: `http://localhost:${port}`, close: () => server.close() })));
}

/** Launch system Chrome. `gl: true` adds SwiftShader flags (needed for WebGL pages; avoid for timing-sensitive checks). */
function launch({ gl = false } = {}) {
	const { chromium } = require(PW);
	return chromium.launch({ executablePath: CHROME, args: gl ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [] });
}

/** Scroll the whole page slowly so lazy images load and Framer appear-effects finish, then wait. */
async function settle(pg) {
	await pg.evaluate(async () => {
		for (let y = 0; y < document.body.scrollHeight; y += 300) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
	});
	await pg.waitForTimeout(1500);
}

module.exports = { DIST, FRAMER, serveDist, launch, settle };
