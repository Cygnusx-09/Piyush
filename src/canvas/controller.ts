// Canvas camera, gestures and item movement. Knows nothing about what the previews contain.
import { items, links, type CanvasItem } from "./registry";
import { load, save, LIMIT, type Camera, type Theme } from "./layout-store";

const PAD = 80; // screen px around fit-all
const LABEL = 36; // screen px of label bar above each preview
const MAX_H = 40_000; // cap for a measured preview height

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const finite = (v: number, fallback: number) => (Number.isFinite(v) ? v : fallback);

export function mountCanvas(shell: HTMLElement) {
	const world = shell.querySelector<HTMLElement>("[data-world]")!;
	const shield = shell.querySelector<HTMLElement>("[data-shield]")!;
	const zoomOut = shell.querySelector<HTMLElement>("[data-zoom-label]")!;
	const status = shell.querySelector<HTMLElement>("[data-status]")!;
	const ac = new AbortController();
	const sig = { signal: ac.signal };

	const saved = load(items.map((i) => i.id));
	const pos = new Map<string, { x: number; y: number }>();
	const size = new Map<string, { w: number; h: number }>();
	const el = new Map<string, HTMLElement>();
	for (const it of items) {
		pos.set(it.id, saved.positions[it.id] ?? { x: it.x, y: it.y });
		size.set(it.id, { w: it.width, h: it.height ?? 900 });
		el.set(it.id, shell.querySelector<HTMLElement>(`[data-item="${it.id}"]`)!);
	}
	let cam: Camera = saved.camera ?? { x: PAD, y: PAD + LABEL, z: 0.4 };

	// ---- theme (canvas only: the site has no dark theme, so previews stay as they really look)
	const themeBtn = shell.querySelector<HTMLButtonElement>("[data-act=theme]")!;
	let theme: Theme = saved.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
	const applyTheme = () => {
		shell.dataset.theme = theme;
		themeBtn.textContent = theme === "dark" ? "Light" : "Dark";
		themeBtn.setAttribute("aria-label", `Switch canvas to ${theme === "dark" ? "light" : "dark"} mode`);
	};
	applyTheme();

	// ---- node lines: one path per registry link, redrawn only when an end moves or resizes
	const svg = shell.querySelector<SVGSVGElement>("[data-links]")!;
	const NS = "http://www.w3.org/2000/svg";
	const wires = links
		.filter((l) => pos.has(l.from) && pos.has(l.to))
		.map((l) => {
			const g = document.createElementNS(NS, "g");
			const path = document.createElementNS(NS, "path");
			const a = document.createElementNS(NS, "circle");
			const b = document.createElementNS(NS, "circle");
			const text = document.createElementNS(NS, "text");
			a.setAttribute("r", "10"); b.setAttribute("r", "10");
			text.textContent = l.label;
			g.append(path, a, b, text);
			svg.append(g);
			return { ...l, path, a, b, text };
		});
	const dirtyWires = new Set(wires);
	function drawWire(w: (typeof wires)[number]) {
		const pa = pos.get(w.from)!, sa = size.get(w.from)!, pb = pos.get(w.to)!, sb = size.get(w.to)!;
		const ca = { x: pa.x + sa.w / 2, y: pa.y + sa.h / 2 }, cb = { x: pb.x + sb.w / 2, y: pb.y + sb.h / 2 };
		// leave from the side facing the target; mostly-vertical pairs use top/bottom
		const horiz = Math.abs(cb.x - ca.x) - (sa.w + sb.w) / 2 > Math.abs(cb.y - ca.y) - (sa.h + sb.h) / 2;
		let x1, y1, x2, y2, dx = 0, dy = 0;
		if (horiz) {
			const r = cb.x > ca.x ? 1 : -1;
			x1 = r > 0 ? pa.x + sa.w : pa.x; y1 = clamp(cb.y, pa.y + 60, pa.y + sa.h - 60);
			x2 = r > 0 ? pb.x : pb.x + sb.w; y2 = clamp(ca.y, pb.y + 60, pb.y + sb.h - 60);
			dx = Math.max(160, Math.abs(x2 - x1) / 2) * r;
		} else {
			const r = cb.y > ca.y ? 1 : -1;
			y1 = r > 0 ? pa.y + sa.h : pa.y; x1 = clamp(cb.x, pa.x + 60, pa.x + sa.w - 60);
			y2 = r > 0 ? pb.y : pb.y + sb.h; x2 = clamp(ca.x, pb.x + 60, pb.x + sb.w - 60);
			dy = Math.max(160, Math.abs(y2 - y1) / 2) * r;
		}
		w.path.setAttribute("d", `M${x1},${y1} C${x1 + dx},${y1 + dy} ${x2 - dx},${y2 - dy} ${x2},${y2}`);
		w.a.setAttribute("cx", String(x1)); w.a.setAttribute("cy", String(y1));
		w.b.setAttribute("cx", String(x2)); w.b.setAttribute("cy", String(y2));
		// label at the curve's midpoint (t = 0.5 of a cubic is the average of the four points, weighted 1-3-3-1)
		w.text.setAttribute("x", String((x1 + 3 * (x1 + dx) + 3 * (x2 - dx) + x2) / 8));
		w.text.setAttribute("y", String((y1 + 3 * (y1 + dy) + 3 * (y2 - dy) + y2) / 8));
		w.text.setAttribute("dy", "-0.6em");
	}
	const markWires = (id: string) => wires.forEach((w) => (w.from === id || w.to === id) && dirtyWires.add(w));

	// ---- rendering: at most one transform write per frame
	let frame = 0;
	const dirtyItems = new Set<string>();
	function schedule() {
		if (!frame) frame = requestAnimationFrame(paint);
	}
	function paint() {
		frame = 0;
		world.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.z})`;
		world.style.setProperty("--iz", String(1 / cam.z));
		zoomOut.textContent = `${Math.round(cam.z * 100)}%`;
		for (const id of dirtyItems) {
			const p = pos.get(id)!;
			el.get(id)!.style.transform = `translate(${p.x}px, ${p.y}px)`;
			markWires(id);
		}
		dirtyItems.clear();
		dirtyWires.forEach(drawWire);
		dirtyWires.clear();
	}
	items.forEach((i) => dirtyItems.add(i.id));
	schedule();

	function setCam(next: Camera) {
		const z = clamp(finite(next.z, cam.z), LIMIT.zMin, LIMIT.zMax);
		cam = { x: clamp(finite(next.x, cam.x), -LIMIT.pos, LIMIT.pos), y: clamp(finite(next.y, cam.y), -LIMIT.pos, LIMIT.pos), z };
		schedule();
		saveSoon();
	}
	function zoomAt(sx: number, sy: number, factor: number) {
		const z = clamp(cam.z * factor, LIMIT.zMin, LIMIT.zMax);
		const wx = (sx - cam.x) / cam.z;
		const wy = (sy - cam.y) / cam.z;
		setCam({ x: sx - wx * z, y: sy - wy * z, z });
	}
	const view = () => shell.getBoundingClientRect();
	const zoomCentre = (f: number) => { const r = view(); zoomAt(r.width / 2, r.height / 2, f); };

	// ---- layout persistence (debounced, flushed on leave)
	let saveTimer = 0;
	function saveNow() {
		clearTimeout(saveTimer);
		saveTimer = 0;
		save({ camera: cam, theme, positions: Object.fromEntries(pos) });
	}
	function saveSoon() {
		clearTimeout(saveTimer);
		saveTimer = window.setTimeout(saveNow, 400);
	}
	addEventListener("pagehide", () => saveTimer && saveNow(), sig);

	// ---- bounds, fit, reveal
	function bounds(ids = items.map((i) => i.id), labelWorld = LABEL / cam.z) {
		let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
		for (const id of ids) {
			const p = pos.get(id)!, s = size.get(id)!;
			x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y - labelWorld);
			x1 = Math.max(x1, p.x + s.w); y1 = Math.max(y1, p.y + s.h);
		}
		return { x0, y0, x1, y1 };
	}
	function fit(ids?: string[]) {
		const r = view();
		let z = cam.z;
		for (let k = 0; k < 3; k++) {
			const b = bounds(ids, LABEL / z);
			z = clamp(Math.min((r.width - PAD * 2) / (b.x1 - b.x0), (r.height - PAD * 2) / (b.y1 - b.y0)), LIMIT.zMin, 1);
		}
		const b = bounds(ids, LABEL / z);
		setCam({ z, x: (r.width - (b.x1 - b.x0) * z) / 2 - b.x0 * z, y: (r.height - (b.y1 - b.y0) * z) / 2 - b.y0 * z });
	}
	function reset() {
		const b = bounds();
		setCam({ z: 0.5, x: PAD - b.x0 * 0.5, y: PAD - b.y0 * 0.5 });
	}
	/** Bring a canvas point near the top-left third of the view without changing zoom. */
	function revealPoint(wx: number, wy: number) {
		const r = view();
		setCam({ ...cam, x: r.width * 0.3 - wx * cam.z, y: PAD + LABEL - wy * cam.z });
	}
	function revealItem(id: string) {
		const p = pos.get(id)!;
		const s = size.get(id)!;
		const r = view();
		const z = Math.min(cam.z, (r.width - PAD * 2) / s.w);
		setCam({ z, x: (r.width - s.w * z) / 2 - p.x * z, y: PAD + LABEL - p.y * z });
	}

	// ---- status line
	let statusTimer = 0;
	function say(msg: string, ms = 1800) {
		status.textContent = msg;
		clearTimeout(statusTimer);
		if (ms) statusTimer = window.setTimeout(() => (status.textContent = ""), ms);
	}

	// ---- gesture ownership
	type Gesture = { kind: "pan" | "move"; id?: string; pointer: number; lastX: number; lastY: number; moved: boolean };
	let g: Gesture | null = null;
	let spaceHeld = false;
	let suppressClick = false;

	const isInteractive = (node: Element | null): boolean => {
		if (!node) return false;
		if (node instanceof HTMLIFrameElement) {
			try { return isInteractive(node.contentDocument?.activeElement ?? null); } catch { return true; }
		}
		return !!node.closest("input, textarea, select, button, a[href], summary, video, [contenteditable=''], [contenteditable='true'], [role='button'], [role='textbox']");
	};
	function onKeyDown(e: KeyboardEvent, focused: Element | null) {
		if (e.code !== "Space" || e.ctrlKey || e.metaKey || e.altKey) return;
		if (isInteractive(focused)) return;
		spaceHeld = true;
		shell.classList.add("space");
		e.preventDefault(); // keep Space from scrolling a preview
	}
	function onKeyUp(e: KeyboardEvent) {
		if (e.code === "Space") { spaceHeld = false; shell.classList.remove("space"); }
	}
	function clearHeld() {
		spaceHeld = false;
		shell.classList.remove("space");
		endGesture();
	}
	addEventListener("keydown", (e) => onKeyDown(e, document.activeElement), sig);
	addEventListener("keyup", onKeyUp, sig);
	addEventListener("blur", clearHeld, sig);
	document.addEventListener("visibilitychange", () => document.hidden && clearHeld(), sig);

	function startGesture(next: Gesture) {
		g = next;
		shield.hidden = false; // routes the rest of the gesture to the host, even over previews
	}
	function endGesture() {
		if (!g) return;
		if (g.moved) { suppressClick = true; setTimeout(() => (suppressClick = false), 0); saveNow(); }
		g = null;
		shield.hidden = true;
	}

	// host pointer input
	shell.addEventListener("pointerdown", (e) => {
		const t = e.target as Element;
		const onEmpty = t === shell || t === world || t.hasAttribute("data-bg");
		const explicitPan = e.button === 1 || (e.button === 0 && spaceHeld);
		if (e.button === 1) e.preventDefault(); // no middle-click autoscroll
		if (explicitPan || (e.button === 0 && onEmpty)) {
			e.preventDefault();
			if (onEmpty) shell.focus({ preventScroll: true });
			startGesture({ kind: "pan", pointer: e.pointerId, lastX: e.clientX, lastY: e.clientY, moved: false });
			return;
		}
		const handle = t.closest<HTMLElement>("[data-handle]");
		if (handle && e.button === 0) {
			e.preventDefault();
			handle.focus({ preventScroll: true });
			startGesture({ kind: "move", id: handle.dataset.handle, pointer: e.pointerId, lastX: e.clientX, lastY: e.clientY, moved: false });
		}
	}, sig);
	addEventListener("pointermove", (e) => {
		if (!g || e.pointerId !== g.pointer) return;
		const dx = e.clientX - g.lastX, dy = e.clientY - g.lastY;
		g.lastX = e.clientX; g.lastY = e.clientY;
		if (dx || dy) g.moved = true;
		if (g.kind === "pan") { cam = { ...cam, x: cam.x + dx, y: cam.y + dy }; schedule(); }
		else if (g.id) {
			const p = pos.get(g.id)!;
			pos.set(g.id, { x: clamp(p.x + dx / cam.z, -LIMIT.pos, LIMIT.pos), y: clamp(p.y + dy / cam.z, -LIMIT.pos, LIMIT.pos) });
			dirtyItems.add(g.id);
			schedule();
		}
	}, sig);
	addEventListener("pointerup", (e) => e.pointerId === g?.pointer && endGesture(), sig);
	addEventListener("pointercancel", (e) => e.pointerId === g?.pointer && endGesture(), sig);
	addEventListener("click", (e) => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); } }, { capture: true, signal: ac.signal });
	addEventListener("auxclick", (e) => { if (e.button === 1) e.preventDefault(); }, sig);

	// wheel: Ctrl/Meta or pinch zooms, otherwise pans
	function wheel(e: WheelEvent, sx: number, sy: number, scrollTarget: Element | null) {
		const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? view().height : 1;
		const dx = e.deltaX * unit, dy = e.deltaY * unit;
		if (e.ctrlKey || e.metaKey) {
			e.preventDefault();
			zoomAt(sx, sy, Math.exp(-dy * 0.0025));
			return;
		}
		if (scrollTarget && canScroll(scrollTarget, dx, dy)) return; // nested scroll area takes it
		if (scrollTarget && pageScrolls(scrollTarget, dy)) return; // a screen-height preview scrolls its own page first
		e.preventDefault();
		setCam({ ...cam, x: cam.x - dx, y: cam.y - dy });
	}
	shell.addEventListener("wheel", (e) => {
		const r = view();
		wheel(e, e.clientX - r.left, e.clientY - r.top, e.target as Element);
	}, { passive: false, signal: ac.signal });

	// keyboard camera when the canvas itself has focus
	shell.addEventListener("keydown", (e) => {
		if (e.target !== shell) return;
		const step = e.shiftKey ? 240 : 60;
		const k = e.key;
		if (k === "ArrowLeft") setCam({ ...cam, x: cam.x + step });
		else if (k === "ArrowRight") setCam({ ...cam, x: cam.x - step });
		else if (k === "ArrowUp") setCam({ ...cam, y: cam.y + step });
		else if (k === "ArrowDown") setCam({ ...cam, y: cam.y - step });
		else if (k === "+" || k === "=") zoomCentre(1.25);
		else if (k === "-" || k === "_") zoomCentre(0.8);
		else if (k === "0") reset();
		else if (k === "1") fit();
		else return;
		e.preventDefault();
	}, sig);

	// item handles: keyboard movement
	shell.querySelectorAll<HTMLElement>("[data-handle]").forEach((h) => {
		h.addEventListener("keydown", (e) => {
			const id = h.dataset.handle!;
			const step = (e.shiftKey ? 100 : 10) / Math.max(cam.z, 0.1);
			const d = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, number[]>)[e.key];
			if (!d) return;
			e.preventDefault();
			const p = pos.get(id)!;
			pos.set(id, { x: clamp(p.x + d[0], -LIMIT.pos, LIMIT.pos), y: clamp(p.y + d[1], -LIMIT.pos, LIMIT.pos) });
			dirtyItems.add(id);
			schedule();
			saveSoon();
		}, sig);
	});

	// name buttons: copy the readable name
	shell.querySelectorAll<HTMLButtonElement>("[data-name]").forEach((b) => {
		b.addEventListener("click", async () => {
			const name = b.dataset.name!;
			try {
				if (!navigator.clipboard) throw 0;
				await navigator.clipboard.writeText(name);
				b.classList.add("copied");
				setTimeout(() => b.classList.remove("copied"), 1200);
				say(`Copied “${name}”`);
			} catch {
				say(`Copy blocked. Select it here: ${name}`, 6000);
			}
		}, sig);
	});

	// keyboard focus offscreen → move the camera, not the page
	shell.addEventListener("focusin", (e) => {
		const item = (e.target as Element).closest<HTMLElement>("[data-item]");
		if (!item || (e.target as Element).tagName === "IFRAME") return;
		const r = item.getBoundingClientRect(), v = view();
		if (r.top < v.top || r.left < v.left || r.top > v.bottom - 40 || r.left > v.right - 40) revealItem(item.dataset.item!);
	}, sig);
	shell.addEventListener("scroll", () => { shell.scrollTop = 0; shell.scrollLeft = 0; }, sig);

	// controls
	shell.querySelector("[data-act=in]")!.addEventListener("click", () => zoomCentre(1.25), sig);
	shell.querySelector("[data-act=out]")!.addEventListener("click", () => zoomCentre(0.8), sig);
	shell.querySelector("[data-act=fit]")!.addEventListener("click", () => fit(), sig);
	shell.querySelector("[data-act=reset]")!.addEventListener("click", reset, sig);
	themeBtn.addEventListener("click", () => { theme = theme === "dark" ? "light" : "dark"; applyTheme(); saveSoon(); }, sig);

	// ---- previews: measure height, route gestures and navigation through the host
	let pending = items.length;
	let fitted = !!saved.camera;
	const settle = () => { if (--pending <= 0 && !fitted) { fitted = true; requestAnimationFrame(() => fit()); } };
	setTimeout(() => { if (!fitted) { fitted = true; fit(); } }, 3000);

	for (const it of items) {
		const frameEl = el.get(it.id)!.querySelector("iframe")!;
		let wired: Document | null = null;
		let counted = false;
		const onLoad = () => {
			const doc = frameEl.contentDocument;
			if (doc && doc.URL !== "about:blank") {
				const path = frameEl.contentWindow!.location.pathname;
				if (path.replace(/\/$/, "") !== it.src.replace(/\/$/, "")) { frameEl.src = it.src; return; } // never wander off
				if (wired !== doc) { wired = doc; wirePreview(it, frameEl, doc); }
			}
			if (!counted) { counted = true; settle(); }
		};
		frameEl.addEventListener("load", onLoad, sig);
		// the frame may have finished before this script ran
		if (frameEl.contentDocument?.readyState === "complete" && frameEl.contentDocument.URL !== "about:blank") onLoad();
	}

	function wirePreview(it: CanvasItem, frameEl: HTMLIFrameElement, doc: Document) {
		const win = doc.defaultView!;
		const pac = new AbortController();
		ac.signal.addEventListener("abort", () => pac.abort());
		const psig = { signal: pac.signal };
		win.addEventListener("pagehide", () => pac.abort(), psig);

		// full-page items: height follows content (fixed-height items scroll inside their frame instead)
		if (it.height === undefined) {
			let measureFrame = 0;
			const measure = () => {
				measureFrame = 0;
				const h = clamp(Math.ceil(doc.documentElement.scrollHeight), 200, MAX_H);
				if (h === size.get(it.id)!.h) return;
				size.set(it.id, { w: it.width, h });
				frameEl.style.height = `${h}px`;
				markWires(it.id);
				schedule();
			};
			const ro = new ResizeObserver(() => { if (!measureFrame) measureFrame = requestAnimationFrame(measure); });
			ro.observe(doc.documentElement);
			if (doc.body) ro.observe(doc.body);
			pac.signal.addEventListener("abort", () => { ro.disconnect(); cancelAnimationFrame(measureFrame); });
			measure();
		}

		// preview point → host-screen point
		const toScreen = (cx: number, cy: number) => {
			const fr = frameEl.getBoundingClientRect(), v = view();
			return { x: fr.left - v.left + cx * cam.z, y: fr.top - v.top + cy * cam.z };
		};

		doc.addEventListener("keydown", (e) => onKeyDown(e, doc.activeElement), psig);
		doc.addEventListener("keyup", onKeyUp, psig);
		win.addEventListener("blur", () => { if (!document.hasFocus()) clearHeld(); }, psig);

		doc.addEventListener("pointerdown", (e) => {
			const explicitPan = e.button === 1 || (e.button === 0 && spaceHeld);
			if (!explicitPan) return;
			e.preventDefault();
			e.stopPropagation();
			const s = toScreen(e.clientX, e.clientY), v = view();
			startGesture({ kind: "pan", pointer: e.pointerId, lastX: s.x + v.left, lastY: s.y + v.top, moved: false });
		}, { capture: true, signal: pac.signal });
		doc.addEventListener("auxclick", (e) => { if (e.button === 1) e.preventDefault(); }, { capture: true, signal: pac.signal });

		doc.addEventListener("wheel", (e) => {
			const s = toScreen(e.clientX, e.clientY);
			wheel(e, s.x, s.y, e.target as Element);
		}, { passive: false, capture: true, signal: pac.signal });

		// links: in-page anchors move the camera, other pages reveal their item, nothing navigates for real
		doc.addEventListener("click", (e) => {
			const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
			if (!a) return;
			const url = new URL(a.href, doc.baseURI);
			const samePage = url.origin === location.origin && url.pathname.replace(/\/$/, "") === it.src.replace(/\/$/, "");
			e.preventDefault();
			e.stopPropagation();
			if (samePage) {
				const target = url.hash ? doc.getElementById(decodeURIComponent(url.hash.slice(1))) : doc.body;
				if (!target) return;
				// screen-height previews scroll inside; full-height ones move the camera to the spot
				if (it.height !== undefined) { win.scrollTo({ top: target === doc.body ? 0 : target.getBoundingClientRect().top + win.scrollY - 96, behavior: "smooth" }); return; }
				const p = pos.get(it.id)!;
				revealPoint(p.x + target.getBoundingClientRect().left + win.scrollX, p.y + target.getBoundingClientRect().top + win.scrollY);
				return;
			}
			const same = (o: CanvasItem) => o.id !== it.id && o.src.replace(/\/$/, "") === url.pathname.replace(/\/$/, "");
			// prefer a screen of the same kind (flow screen → flow screen)
			const other = url.origin === location.origin && (items.find((o) => same(o) && (o.height === undefined) === (it.height === undefined)) ?? items.find(same));
			if (other) { revealItem(other.id); return; }
			say(`Link to ${url.origin === location.origin ? url.pathname : url.href} — not on the canvas. Ask to add it.`, 3500);
		}, { capture: true, signal: pac.signal });
		doc.addEventListener("submit", (e) => { e.preventDefault(); e.stopPropagation(); say("Form submit blocked on the canvas."); }, { capture: true, signal: pac.signal });
	}

	return () => {
		saveNow();
		ac.abort();
		cancelAnimationFrame(frame);
		clearTimeout(statusTimer);
	};
}

/** In a fixed-height preview, can the page itself scroll further vertically? (Full-height previews never scroll.) */
function pageScrolls(target: Element, dy: number): boolean {
	const doc = target.ownerDocument;
	if (doc === document || !dy) return false;
	const s = doc.scrollingElement ?? doc.documentElement;
	const max = s.scrollHeight - s.clientHeight;
	return max > 1 && (dy < 0 ? s.scrollTop > 0 : s.scrollTop < max - 1);
}

/** Can this element (or an ancestor below the page root) scroll further in the wheel direction? */
function canScroll(start: Element, dx: number, dy: number): boolean {
	const doc = start.ownerDocument;
	for (let n: Element | null = start; n && n !== doc.body && n !== doc.documentElement; n = n.parentElement) {
		const cs = getComputedStyle(n);
		if (dy && /(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight) {
			if ((dy < 0 && n.scrollTop > 0) || (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1)) return true;
		}
		if (dx && /(auto|scroll)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth) {
			if ((dx < 0 && n.scrollLeft > 0) || (dx > 0 && n.scrollLeft + n.clientWidth < n.scrollWidth - 1)) return true;
		}
	}
	return false;
}
