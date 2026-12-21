// Comment mode: click an element or drag an area on any preview, type a note, send.
// Notes go to site/canvas-notes.json through the dev server (notes-server.mjs); the agent reads them there and makes the change.
import { items, type CanvasItem } from "./registry";

export interface Note {
	id: string;
	kind: "comment";
	text: string;
	done: boolean;
	item: string | null;
	page: string;
	/** CSS path of the element (or the element at the centre of an area). */
	where: string;
	/** The element's text or image alt, so the note still makes sense if the layout moves. */
	snippet: string;
	/** Selection box in page px of that preview. */
	x: number;
	y: number;
	w: number;
	h: number;
	created: string;
}

interface Pick { it: CanvasItem; x: number; y: number; w: number; h: number; where: string; snippet: string }

const API = "/__canvas/notes";
const DRAG = 6; // px of pointer travel that turns a click into an area selection

export function mountComments(shell: HTMLElement) {
	const ac = new AbortController();
	const sig = { signal: ac.signal };
	const toggle = shell.querySelector<HTMLButtonElement>("[data-act=comment]")!;
	const count = shell.querySelector<HTMLElement>("[data-comment-count]")!;
	const status = shell.querySelector<HTMLElement>("[data-status]")!;
	const form = shell.querySelector<HTMLFormElement>("[data-composer]")!;
	const input = form.querySelector<HTMLTextAreaElement>("[data-input]")!;
	const targetLine = form.querySelector<HTMLElement>("[data-target]")!;
	const delBtn = form.querySelector<HTMLButtonElement>("[data-delete]")!;
	const doneBtn = form.querySelector<HTMLButtonElement>("[data-done]")!;

	const parts = new Map(items.map((it) => {
		const root = shell.querySelector<HTMLElement>(`[data-item="${it.id}"]`)!;
		const marks = root.querySelector<HTMLElement>("[data-marks]")!;
		const hl = document.createElement("div");
		hl.className = "hl";
		hl.hidden = true;
		marks.append(hl);
		return [it.id, { it, root, frame: root.querySelector("iframe")!, pick: root.querySelector<HTMLElement>("[data-pick]")!, marks, hl }];
	}));

	let notes: Note[] = [];
	let on = false;
	let selected: Pick | null = null;
	let editing: Note | null = null;
	let anchor: HTMLElement | null = null;

	let statusTimer = 0;
	const say = (m: string, ms = 2200) => {
		status.textContent = m;
		clearTimeout(statusTimer);
		if (ms) statusTimer = window.setTimeout(() => (status.textContent = ""), ms);
	};

	// ---- mode
	function setMode(next: boolean) {
		on = next;
		shell.classList.toggle("commenting", on);
		toggle.setAttribute("aria-pressed", String(on));
		if (!on) { closeComposer(); parts.forEach((p) => (p.hl.hidden = true)); }
		say(on ? "Comment: click an element, or drag over an area. Esc to stop." : "", on ? 4000 : 1);
	}
	toggle.addEventListener("click", () => setMode(!on), sig);

	const typing = (el: Element | null) => !!el?.closest?.("input, textarea, select, [contenteditable=''], [contenteditable='true']");
	function onKey(e: KeyboardEvent, focused: Element | null) {
		if (e.key === "Escape") {
			if (!form.hidden) { closeComposer(); e.preventDefault(); }
			else if (on) { setMode(false); e.preventDefault(); }
			return;
		}
		if ((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(focused)) { setMode(!on); e.preventDefault(); }
	}
	addEventListener("keydown", (e) => onKey(e, document.activeElement), sig);

	// ---- reading the preview under the pointer
	const ctx = (id: string) => {
		const p = parts.get(id)!;
		const doc = p.frame.contentDocument;
		const win = p.frame.contentWindow;
		const fr = p.frame.getBoundingClientRect();
		return { p, doc, win, fr, k: fr.width / p.it.width };
	};
	function elementAt(id: string, cx: number, cy: number) {
		const { doc, fr, k } = ctx(id);
		const el = doc?.elementFromPoint((cx - fr.left) / k, (cy - fr.top) / k);
		return el && el !== doc!.documentElement && el !== doc!.body ? el : null;
	}
	function pickElement(id: string, el: Element): Pick {
		const { p, win } = ctx(id);
		const r = el.getBoundingClientRect();
		return { it: p.it, x: r.left + win!.scrollX, y: r.top + win!.scrollY, w: r.width, h: r.height, where: pathOf(el), snippet: snippetOf(el) };
	}
	function showBox(id: string, b: { x: number; y: number; w: number; h: number }, area = false) {
		parts.forEach((p) => (p.hl.hidden = p.it.id !== id));
		const hl = parts.get(id)!.hl;
		hl.classList.toggle("area", area);
		Object.assign(hl.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
		hl.hidden = false;
		return hl;
	}

	// ---- picking: hover highlights, click selects the element, drag selects an area
	for (const { it, pick } of parts.values()) {
		let hoverFrame = 0, lastX = 0, lastY = 0;
		let drag: { pointer: number; sx: number; sy: number; area: boolean } | null = null;

		pick.addEventListener("pointermove", (e) => {
			lastX = e.clientX; lastY = e.clientY;
			if (drag && e.pointerId === drag.pointer) {
				if (!drag.area && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > DRAG) drag.area = true;
				if (drag.area) showBox(it.id, areaBox(it.id, drag.sx, drag.sy, e.clientX, e.clientY), true);
				return;
			}
			if (!form.hidden || hoverFrame) return;
			hoverFrame = requestAnimationFrame(() => {
				hoverFrame = 0;
				const el = elementAt(it.id, lastX, lastY);
				if (el) showBox(it.id, pickElement(it.id, el));
			});
		}, sig);
		pick.addEventListener("pointerleave", () => { if (!drag && form.hidden) parts.get(it.id)!.hl.hidden = true; }, sig);
		pick.addEventListener("pointerdown", (e) => {
			if (e.button !== 0 || shell.classList.contains("space")) return; // Space/middle drag still pans
			e.preventDefault();
			e.stopPropagation();
			pick.setPointerCapture(e.pointerId);
			drag = { pointer: e.pointerId, sx: e.clientX, sy: e.clientY, area: false };
		}, sig);
		const finish = (e: PointerEvent, cancelled = false) => {
			if (!drag || e.pointerId !== drag.pointer) return;
			const d = drag;
			drag = null;
			if (cancelled) return;
			if (d.area) {
				const b = areaBox(it.id, d.sx, d.sy, e.clientX, e.clientY);
				const { win } = ctx(it.id);
				const centre = parts.get(it.id)!.frame.contentDocument?.elementFromPoint(b.x - win!.scrollX + b.w / 2, b.y - win!.scrollY + b.h / 2);
				const near = centre && centre.tagName !== "HTML" && centre.tagName !== "BODY" ? centre : null;
				openComposer({ it, ...b, where: `area ${Math.round(b.w)}×${Math.round(b.h)} at ${Math.round(b.x)},${Math.round(b.y)}${near ? ` around ${pathOf(near)}` : ""}`, snippet: near ? snippetOf(near) : "" }, showBox(it.id, b, true));
			} else {
				const el = elementAt(it.id, e.clientX, e.clientY);
				if (!el) return;
				const sel = pickElement(it.id, el);
				openComposer(sel, showBox(it.id, sel));
			}
		};
		pick.addEventListener("pointerup", (e) => finish(e), sig);
		pick.addEventListener("pointercancel", (e) => finish(e, true), sig);
		pick.addEventListener("lostpointercapture", () => (drag = null), sig);
	}
	function areaBox(id: string, x1: number, y1: number, x2: number, y2: number) {
		const { fr, k, win } = ctx(id);
		const ax = (Math.min(x1, x2) - fr.left) / k + win!.scrollX, ay = (Math.min(y1, y2) - fr.top) / k + win!.scrollY;
		return { x: ax, y: ay, w: Math.abs(x2 - x1) / k, h: Math.abs(y2 - y1) / k };
	}

	// ---- marks follow the preview's own scroll (screen-height frames)
	for (const p of parts.values()) {
		const wire = () => {
			const win = p.frame.contentWindow;
			if (!win || p.frame.contentDocument?.URL === "about:blank") return;
			const sync = () => (p.marks.style.translate = `${-win.scrollX}px ${-win.scrollY}px`);
			win.addEventListener("scroll", sync, { passive: true, signal: ac.signal });
			p.frame.contentDocument!.addEventListener("keydown", (e) => onKey(e, p.frame.contentDocument!.activeElement), sig);
			sync();
		};
		p.frame.addEventListener("load", wire, sig);
		if (p.frame.contentDocument?.readyState === "complete") wire();
	}

	// ---- composer
	let followFrame = 0;
	function follow() {
		followFrame = 0;
		if (form.hidden || !anchor) return;
		const a = anchor.getBoundingClientRect(), v = shell.getBoundingClientRect();
		const w = form.offsetWidth, h = form.offsetHeight;
		let left = a.left - v.left, top = a.bottom - v.top + 10;
		if (top + h > v.height - 12) top = a.top - v.top - h - 10;
		left = Math.min(Math.max(12, left), v.width - w - 12);
		top = Math.min(Math.max(12, top), v.height - h - 12);
		form.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
		followFrame = requestAnimationFrame(follow); // stays with the selection while the camera moves
	}
	function openComposer(sel: Pick | null, at: HTMLElement, note: Note | null = null) {
		selected = sel;
		editing = note;
		anchor = at;
		const it = note ? items.find((i) => i.id === note.item) : sel?.it;
		const snip = (note ?? sel)!.snippet;
		targetLine.textContent = `${it?.name ?? note?.page ?? ""} · ${snip ? `“${snip.slice(0, 70)}${snip.length > 70 ? "…" : ""}”` : (note ?? sel)!.where}`;
		input.value = note?.text ?? "";
		delBtn.hidden = !note;
		doneBtn.hidden = !note;
		if (note) doneBtn.textContent = note.done ? "Reopen" : "Mark done";
		form.hidden = false;
		cancelAnimationFrame(followFrame);
		follow();
		input.focus({ preventScroll: true });
		grow();
	}
	function closeComposer() {
		form.hidden = true;
		cancelAnimationFrame(followFrame);
		selected = editing = null;
		anchor = null;
		parts.forEach((p) => (p.hl.hidden = true));
	}
	const grow = () => { input.style.height = "auto"; input.style.height = `${Math.min(input.scrollHeight, 160)}px`; };
	input.addEventListener("input", grow, sig);
	input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } }, sig);

	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		const text = input.value.trim();
		if (!text) { closeComposer(); return; }
		if (editing) editing.text = text;
		else if (selected) {
			notes.push({
				id: crypto.randomUUID(), kind: "comment", text, done: false, item: selected.it.id, page: selected.it.src,
				where: selected.where.slice(0, 600), snippet: selected.snippet.slice(0, 400),
				x: round(selected.x), y: round(selected.y), w: round(selected.w), h: round(selected.h), created: new Date().toISOString(),
			});
		}
		closeComposer();
		renderPins();
		await persist("Comment saved. Ask me to “do the canvas comments”.");
	}, sig);
	delBtn.addEventListener("click", async () => {
		if (!editing) return;
		notes = notes.filter((n) => n !== editing);
		closeComposer();
		renderPins();
		await persist("Comment deleted.");
	}, sig);
	doneBtn.addEventListener("click", async () => {
		if (!editing) return;
		editing.done = !editing.done;
		closeComposer();
		renderPins();
		await persist(undefined);
	}, sig);

	// ---- pins
	function renderPins() {
		parts.forEach((p) => p.marks.querySelectorAll(".pin").forEach((n) => n.remove()));
		notes.forEach((n, i) => {
			const p = n.item ? parts.get(n.item) : undefined;
			if (!p) return;
			const pin = document.createElement("button");
			pin.type = "button";
			pin.className = "pin";
			pin.classList.toggle("done", n.done);
			pin.textContent = n.done ? "✓" : String(i + 1);
			pin.style.left = `${n.x}px`;
			pin.style.top = `${n.y}px`;
			pin.setAttribute("aria-label", `Comment ${i + 1}${n.done ? " (done)" : ""}: ${n.text}`);
			pin.title = n.text;
			pin.addEventListener("click", () => {
				const box = showBox(n.item!, n, n.where.startsWith("area"));
				openComposer(null, box, n);
			});
			p.marks.append(pin);
		});
		const open = notes.filter((n) => !n.done).length;
		count.textContent = open ? String(open) : "";
	}

	// ---- storage
	async function load() {
		try {
			const r = await fetch(API);
			if (!r.ok) throw 0;
			const doc = await r.json();
			notes = Array.isArray(doc.notes) ? doc.notes : [];
		} catch {
			say("Comments need the dev server (npx astro dev).", 4000);
		}
		renderPins();
	}
	async function persist(msg?: string) {
		try {
			const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ notes }) });
			if (!r.ok) throw 0;
			if (msg) say(msg, 3500);
		} catch {
			say("Couldn't save the comment. Is the dev server running?", 5000);
		}
	}
	void load();
	// pick up changes the agent made (e.g. marking comments done) when you come back to the tab
	addEventListener("focus", () => { if (form.hidden) void load(); }, sig);

	return () => {
		ac.abort();
		cancelAnimationFrame(followFrame);
		clearTimeout(statusTimer);
	};
}

const round = (v: number) => Math.round(v * 10) / 10;

function pathOf(el: Element): string {
	const parts: string[] = [];
	for (let n: Element | null = el; n && n.tagName !== "BODY" && n.tagName !== "HTML"; n = n.parentElement) {
		const tag = n.tagName.toLowerCase();
		if (n.id) { parts.unshift(`${tag}#${n.id}`); break; }
		let s = tag;
		const cls = [...n.classList].filter((c) => !c.startsWith("astro-")).slice(0, 2);
		if (cls.length) s += `.${cls.join(".")}`;
		const parent: Element | null = n.parentElement;
		if (parent) {
			const same = [...parent.children].filter((c) => c.tagName === n!.tagName);
			if (same.length > 1) s += `:nth-of-type(${same.indexOf(n) + 1})`;
		}
		parts.unshift(s);
		if (parts.length >= 6) break;
	}
	return parts.join(" > ");
}

function snippetOf(el: Element): string {
	const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
	if (text) return text.slice(0, 160);
	const img = el instanceof HTMLImageElement ? el : el.querySelector("img");
	if (img?.alt) return `image: ${img.alt}`.slice(0, 160);
	return el.getAttribute("aria-label")?.slice(0, 160) ?? "";
}
