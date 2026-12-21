// Saved layout: camera + item positions only. Content always comes from the registry.
export interface Camera { x: number; y: number; z: number }
export type Theme = "light" | "dark";
export interface Layout { camera?: Camera; theme?: Theme; positions: Record<string, { x: number; y: number }> }

const KEY = "gp-portfolio:canvas:v1";
const VERSION = 1;
export const LIMIT = { pos: 100_000, zMin: 0.05, zMax: 4 };

const num = (v: unknown, lim: number): v is number => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= lim;

export function load(ids: string[]): Layout {
	const out: Layout = { positions: {} };
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw || raw.length > 20_000) return out;
		const doc = JSON.parse(raw);
		if (doc?.v !== VERSION) return out;
		const c = doc.camera;
		if (c && num(c.x, LIMIT.pos) && num(c.y, LIMIT.pos) && num(c.z, LIMIT.zMax) && c.z >= LIMIT.zMin) out.camera = { x: c.x, y: c.y, z: c.z };
		if (doc.theme === "light" || doc.theme === "dark") out.theme = doc.theme;
		for (const id of ids) {
			const p = doc.positions?.[id];
			if (p && num(p.x, LIMIT.pos) && num(p.y, LIMIT.pos)) out.positions[id] = { x: p.x, y: p.y };
		}
	} catch {
		/* malformed or unavailable storage: defaults */
	}
	return out;
}

export function save(layout: Layout) {
	try {
		localStorage.setItem(KEY, JSON.stringify({ v: VERSION, ...layout }));
	} catch {
		/* quota or disabled storage: layout just won't persist */
	}
}
