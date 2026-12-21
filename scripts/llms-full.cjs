// After `astro build`: writes dist/llms-full.txt, the readable text of every page that dist/llms.txt links to,
// so AI tools can read the whole portfolio in one file. No dependencies: a small HTML → Markdown-ish pass.
const fs = require("fs"), path = require("path");
const DIST = path.join(__dirname, "..", "dist");
const index = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
const site = (index.match(/\]\((https?:\/\/[^/)]+)\//) || [])[1];
const pages = [...index.matchAll(/^- \[([^\]]+)\]\((https?:\/\/[^)]+)\)/gm)].filter(([, , u]) => site && u.startsWith(site));

const decode = (s) => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
function toText(html) {
	let h = (html.match(/<main[\s\S]*<\/main>/i) || html.match(/<body[\s\S]*<\/body>/i) || [html])[0];
	h = h.replace(/<(script|style|svg|noscript|template|canvas|video|header|nav|footer|button)\b[\s\S]*?<\/\1>/gi, " ");
	h = h.replace(/<[^>]+aria-hidden="true"[^>]*>[\s\S]*?<\/(span|div|i)>/gi, " ");
	h = h.replace(/<img[^>]*alt="([^"]+)"[^>]*>/gi, (_, a) => `\n[Image: ${a}]\n`);
	h = h.replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, t) => `\n\n${"#".repeat(+n + 1)} ${t}\n\n`);
	h = h.replace(/<li[^>]*>/gi, "\n- ").replace(/<\/(p|div|section|article|figcaption|blockquote|ul|ol|tr|dd|dt)>/gi, "\n").replace(/<br\s*\/?>/gi, "\n");
	h = decode(h.replace(/<[^>]+>/g, " ")).replace(/\s*\(opens in new tab\)/g, "");
	return h.split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim()).filter((l) => l !== "-").filter((l, i, a) => l || (a[i - 1] && a[i - 1].trim())).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
const head = index.split("\n## ")[0].trim();
const parts = pages.map(([, title, url]) => {
	const rel = new URL(url).pathname.replace(/\/$/, "");
	const file = path.join(DIST, rel, "index.html");
	if (!fs.existsSync(file)) return "";
	return `\n\n---\n\n# ${title}\n\nURL: ${url}\n\n${toText(fs.readFileSync(file, "utf8"))}`;
});
fs.writeFileSync(path.join(DIST, "llms-full.txt"), head + "\n" + parts.join("") + "\n");
console.log(`llms-full.txt: ${pages.length} pages, ${Math.round(fs.statSync(path.join(DIST, "llms-full.txt")).size / 1024)} KB`);
