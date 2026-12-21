// Dev-server only: saves canvas notes to site/canvas-notes.json so the agent can read them.
// Not part of the built site (apply: "serve").
import { readFile, writeFile, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const FILE = fileURLToPath(new URL("../../canvas-notes.json", import.meta.url));
const MAX_BYTES = 500_000;
const KINDS = new Set(["comment", "suggestion", "note"]);

const str = (v, max) => typeof v === "string" && v.length <= max;
const num = (v) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 1e6;
function valid(n) {
	return n && str(n.id, 40) && KINDS.has(n.kind) && str(n.text, 5000) && typeof n.done === "boolean" && num(n.x) && num(n.y) && num(n.w) && num(n.h) &&
		(n.item === null || str(n.item, 80)) && str(n.page, 200) && str(n.where, 600) && str(n.snippet, 400) && str(n.created, 40);
}

export default function canvasNotes() {
	return {
		name: "canvas-notes",
		apply: "serve",
		configureServer(server) {
			server.middlewares.use("/__canvas/notes", async (req, res) => {
				const send = (code, body) => { res.statusCode = code; res.setHeader("content-type", "application/json"); res.end(JSON.stringify(body)); };
				try {
					if (req.method === "GET") {
						const raw = await readFile(FILE, "utf8").catch(() => '{"notes":[]}');
						return send(200, JSON.parse(raw));
					}
					if (req.method !== "POST") return send(405, { error: "method" });
					let size = 0;
					const chunks = [];
					for await (const c of req) { size += c.length; if (size > MAX_BYTES) return send(413, { error: "too big" }); chunks.push(c); }
					const doc = JSON.parse(Buffer.concat(chunks).toString("utf8"));
					if (!Array.isArray(doc?.notes) || doc.notes.length > 500 || !doc.notes.every(valid)) return send(400, { error: "invalid" });
					const out = JSON.stringify({ notes: doc.notes.map(({ id, kind, text, done, item, page, where, snippet, x, y, w, h, created }) => ({ id, kind, text, done, item, page, where, snippet, x, y, w, h, created })) }, null, "\t");
					await writeFile(FILE + ".tmp", out + "\n");
					await rename(FILE + ".tmp", FILE);
					send(200, { ok: true });
				} catch {
					send(500, { error: "failed" });
				}
			});
		},
	};
}
