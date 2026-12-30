// @ts-nocheck — a port of plain JS (garden-letters/garden.js); kept close to the original so the two can be compared.
// Garden strip: the lawn under the footer (SiteFooter, FOOTER_REVEAL = "garden"). Display only: one word is mown
// into the grass as the strip comes into view, leaf shadows drift, the pointer pushes the grass.
// After "Garden Letters" by Koshish Shrestha (koshish.dev/ranch/garden-letters). Own code: ../../garden-letters/.
// Left out of the original: typing, drawing, undo, flowers, the tune panel, the white smudged edge (the strip is full bleed).
//
// Units: the lawn is 1 high and W wide (W = the strip's own width / height). y goes down.

// ---------------------------------------------------------------- tune by eye
// Piyush's values from the Tune panel, 2026-12-22 ("make these final")
export const CFG = {
	bladeLength: 0.033, // share of the strip's height
	bladeWidth: 0.0017,
	density: 80, // thousands of blades per 4:3 of lawn
	cutHeight: 0.47, // mown grass, as a share of a full blade
	wind: 1.1,
	touch: 0.8, // push from the pointer
	shadowSoft: 3,
	shadowDark: 0.86,
	writeSpeed: 4, // letters per second
	wordHeight: 0.62, // the word's height (ascender to descender) as a share of the strip
	growTime: 1.4, // seconds: the grass growing out of the flat green, top to bottom (2026-12-22; first left to right)
	growSoft: 0.45, // how wide the growing edge is, as a share of the strip's height: higher = more of a dissolve, lower = more of a wipe
	wordAfter: 0.55, // the mower starts writing once this share of the growing is done
	letterFat: 0.06, // extra stroke round each letter, as a share of the letter size (copperplate hairlines vanish in grass below ~0.05)
};
// Carattere (Piyush, 2026-12-22, the one place the site leaves Google Sans Flex): a free (OFL) Italian-hand script,
// self-hosted Latin subset (public/fonts/Carattere-latin.woff2, 31 KB), fetched only when the lawn starts.
// Tried before: Snell Roundhand via local() with Pinyon Script for non-Macs; Pacifico. Their files stay in public/fonts/.
const FONT = '400 #px "Lawn Script", cursive';
export async function loadFont() {
	if ([...document.fonts].some((f) => f.family === "Lawn Script")) return;
	const face = new FontFace(
		"Lawn Script",
		'url("/fonts/Carattere-latin.woff2") format("woff2")',
	);
	document.fonts.add(face);
	await face.load().catch(() => {}); // nothing loads: the browser's cursive stands in
}
const THINNEST = 17; // small letters are thickened to about this, or the grass hides them
// What the grass grows out of: must match `.garden` background in SiteFooter.astro. GREEN_BASE = true → the flat green
// (#3b6e2a) it grew from until 2026-12-22, when Piyush dropped that green box ("now have time to load"): it grows from white.
const GREEN_BASE = false;
const BARE = GREEN_BASE ? [0x3b / 255, 0x6e / 255, 0x2a / 255] : [1, 1, 1];
const GRASS = { shade: [0.055, 0.235, 0.1], mid: [0.23, 0.51, 0.18], sun: [0.665, 0.81, 0.36], cut: [0.91, 0.92, 0.61] };
const CH = 320; // height of the hidden word / cut map, in its own pixels
// ----------------------------------------------------------------------------

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function random(seed) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const LATTICE = Float32Array.from({ length: 4096 }, random(5));
function noise(x, y) {
	const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
	const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
	const at = (a, b) => LATTICE[(a & 63) + (b & 63) * 64];
	const p = at(xi, yi), q = at(xi + 1, yi), r = at(xi, yi + 1), s = at(xi + 1, yi + 1);
	return p + (q - p) * u + (r - p + (p - q - r + s) * u) * v;
}
function blur(src, w, h, r, passes = 2) {
	if (r < 1) return src;
	let a = src;
	const b = new Float32Array(src.length);
	const run = (from, to, n, lines, step, jump) => {
		for (let l = 0; l < lines; l++) {
			const o = l * jump;
			let sum = 0;
			for (let i = -r; i <= r; i++) sum += from[o + clamp(i, 0, n - 1) * step];
			for (let i = 0; i < n; i++) {
				to[o + i * step] = sum / (2 * r + 1);
				sum += from[o + Math.min(n - 1, i + r + 1) * step] - from[o + Math.max(0, i - r) * step];
			}
		}
	};
	for (let p = 0; p < passes; p++) {
		run(a, b, w, h, 1, w);
		const c = p ? a : new Float32Array(src.length);
		run(b, c, h, w, w, 1);
		a = c;
	}
	return a;
}
function sheet(w, h) {
	const c = document.createElement("canvas");
	c.width = w;
	c.height = h;
	return c.getContext("2d", { willReadFrequently: true });
}

export function webgl2() {
	try {
		return !!document.createElement("canvas").getContext("webgl2");
	} catch {
		return false;
	}
}

// Lets the page draw and react between two steps of the build, so building never holds it (2026-12-30: it was one
// block of ~0.1 s, 4 to 6 times that on a phone, on every page).
const breathe = () => new Promise<void>((r) => setTimeout(r, 0));
// How much this device can take, kept for the tab, so the next page's lawn starts at the right level
const LEVEL = "lawn-level";

/** Starts the lawn on `canvas` (sized by CSS). Returns { run(on), aspect, destroy() }, or null without WebGL 2. Built in short steps. */
export async function startGarden(canvas: HTMLCanvasElement, word: string) {
	const calm = matchMedia("(prefers-reduced-motion: reduce)");
	const rect = canvas.getBoundingClientRect();
	const W = clamp(rect.width / Math.max(1, rect.height), 1, 10);
	const CW = Math.round(CH * W), WIDER = W / (4 / 3);
	const GH = 30, GW = Math.round(GH * W);
	const SM = 0.2, SH = CH, SW = Math.round((SH * (W + 2 * SM)) / (1 + 2 * SM));
	const SEGS = 5, MAX_BLADES = Math.ceil((import.meta.env.DEV ? 220 : CFG.density) * 1000 * WIDER); // dev: room for the density slider

	const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
	if (!gl) return null;

	// ---- leaf shadows (same two layers as the original, spread over the wider strip) ----
	const leafLayers = await (async () => {
		const draw = (seed, paint) => {
			const g = sheet(SW, SH), r = random(seed), k = SH / (1 + 2 * SM);
			g.setTransform(SW / (W + 2 * SM), 0, 0, k, (SM * SW) / (W + 2 * SM), SM * k);
			g.fillStyle = g.strokeStyle = "#fff";
			g.lineCap = "round";
			const leaf = (x, y, a, len, fat) => {
				const c = Math.cos(a), s = Math.sin(a), px = -s * len * fat, py = c * len * fat;
				g.beginPath();
				g.moveTo(x, y);
				g.quadraticCurveTo(x + c * len * 0.45 + px, y + s * len * 0.45 + py, x + c * len, y + s * len);
				g.quadraticCurveTo(x + c * len * 0.45 - px, y + s * len * 0.45 - py, x, y);
				g.fill();
			};
			const twig = (x, y, a, len, size, fat, open) => {
				const n = Math.round(len / (size * 0.42));
				for (let i = 0; i < n; i++) {
					const nx = x + (Math.cos(a) * len) / n, ny = y + (Math.sin(a) * len) / n;
					g.lineWidth = 0.008;
					g.beginPath();
					g.moveTo(x, y);
					g.lineTo(nx, ny);
					g.stroke();
					for (const side of [-1, 1]) if (r() > 0.12) leaf(nx, ny, a + side * (open + r() * 0.35), size * (0.75 + r() * 0.5), fat);
					x = nx;
					y = ny;
					a += (r() - 0.5) * 0.22;
				}
			};
			paint(twig, leaf, r);
			const px = g.getImageData(0, 0, SW, SH).data, out = new Float32Array(SW * SH);
			for (let i = 0; i < out.length; i++) out[i] = px[i * 4 + 3] / 255;
			return out;
		};
		const tree = draw(11, (twig, leaf, r) => {
			for (let i = 0; i < 17 * WIDER; i++) twig((0.6 + r() * 0.95) * WIDER, -0.2 + r() * 0.2, 1.2 + r() * 1.1, 0.28 + r() * 0.26, 0.115, 0.29, 0.6);
			for (let i = 0; i < 6; i++) twig(W + 0.17, 0.02 + r() * 0.75, 2.7 + r() * 0.7, 0.35 + r() * 0.5, 0.1, 0.25, 0.6);
			for (let i = 0; i < 6 * WIDER; i++) twig((0.65 + r() * 0.6) * WIDER, 0.32 + r() * 0.3, 1.0 + r() * 1.6, 0.22 + r() * 0.25, 0.08, 0.25, 0.6);
		});
		await breathe();
		const spray = draw(29, (twig, leaf, r) => {
			for (let i = 0; i < 6; i++) leaf(0.62 * WIDER, -0.06 + i * 0.065, 2.95 + r() * 0.3, (0.5 + r() * 0.3) * WIDER, 0.055);
			for (let i = 0; i < 8 * WIDER; i++) twig((0.35 + r() * 0.85) * WIDER, 0.3 + r() * 0.35, 0.9 + r() * 1.5, 0.22 + r() * 0.25, 0.085, 0.22, 0.7);
			twig(-0.15, 0.92, -0.25, 0.75 * WIDER, 0.13, 0.16, 0.5);
		});
		return [tree, spray];
	})();

	// ---- wind: a small grid of springs ----
	const windX = new Float32Array(GW * GH), windY = windX.slice(), speedX = windX.slice(), speedY = windX.slice();
	const windData = new Float32Array(GW * GH * 4);
	let stir = 0;
	function stepWind(t, dt) {
		stir *= Math.exp(-dt * 0.9);
		const strength = CFG.wind * (1 + stir);
		for (let j = 0, i = 0; j < GH; j++)
			for (let k = 0; k < GW; k++, i++) {
				const x = (k / GW) * W, y = j / GH;
				const front = clamp((noise(x * 1.7 - t * 0.62, y * 1.1 + t * 0.07) - 0.42) * 2.6);
				const eddy = noise(x * 6 - t * 1.5, y * 6 + 20) - 0.5;
				const pushX = strength * (0.05 + front * 0.34 + eddy * 0.13);
				const pushY = strength * (front * 0.06 + (noise(x * 5 + 9, y * 5 - t * 1.1) - 0.5) * 0.16);
				speedX[i] += ((pushX - windX[i]) * 46 - speedX[i] * 4.6) * dt;
				speedY[i] += ((pushY - windY[i]) * 46 - speedY[i] * 4.6) * dt;
				windX[i] += speedX[i] * dt;
				windY[i] += speedY[i] * dt;
				windData[i * 4] = windX[i];
				windData[i * 4 + 1] = windY[i];
				windData[i * 4 + 2] = front * strength;
			}
	}
	function brushPast(x, y, dx, dy) {
		const R = 0.11, d = Math.hypot(dx, dy);
		if (!d || calm.matches) return;
		const f = ((Math.min(d, 0.12) / d) * 42 * CFG.touch);
		stir = Math.min(0.6, stir + d * 0.25 * CFG.touch);
		for (let j = 0, i = 0; j < GH; j++)
			for (let k = 0; k < GW; k++, i++) {
				const a = ((k / GW) * W - x) / R, b = (j / GH - y) / R, fall = Math.exp(-(a * a + b * b));
				if (fall < 0.02) continue;
				speedX[i] = clamp(speedX[i] + dx * f * fall, -6, 6);
				speedY[i] = clamp(speedY[i] + dy * f * fall, -6, 6);
			}
	}

	// ---- the word: drawn on a hidden canvas; "cut" eases towards it, letter by letter ----
	let letters = 0, progress = 0, writing = false;
	// GROW = false (Piyush 2026-12-22: "no reveal animation on the grass"): the lawn is there, grown, from its first frame.
	// true → it grows in (CFG.growTime) the first time the strip is seen.
	const GROW = false;
	let grow = calm.matches || !GROW ? 1 : 0;
	let wordInk = new Float32Array(CW * CH);
	const turn = new Float32Array(CW * CH).fill(1e9);
	const cut = new Float32Array(CW * CH), cutBytes = new Uint8Array(CW * CH);
	let cutBusy = false;
	function setWord() {
		const g = sheet(CW, CH), text = word.trim();
		turn.fill(1e9);
		letters = text.length;
		if (!letters) return;
		g.font = FONT.replace("#", "100");
		const m = g.measureText(text);
		const wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
		const size = Math.min((CW * 0.8) / wide, (CH * CFG.wordHeight) / tall);
		g.font = FONT.replace("#", String(100 * size));
		const fat = Math.max(100 * size * CFG.letterFat, clamp(THINNEST - 13 * size, 0, 3));
		g.fillStyle = g.strokeStyle = "#fff";
		g.lineJoin = g.lineCap = "round";
		g.lineWidth = fat;
		const x0 = (CW - wide * size) / 2, x = x0 + m.actualBoundingBoxLeft * size;
		const y = (CH - tall * size) / 2 + m.actualBoundingBoxAscent * size;
		g.fillText(text, x, y);
		if (fat > 0) g.strokeText(text, x, y);
		for (let row = 0; row < CH; row++) for (let px = 0; px < CW; px++) turn[row * CW + px] = clamp((px - x0) / (wide * size)) * letters;
		const px = g.getImageData(0, 0, CW, CH).data, out = new Float32Array(CW * CH);
		for (let i = 0; i < out.length; i++) out[i] = px[i * 4 + 3] / 255;
		wordInk = blur(out, CW, CH, 2, 1);
		cutBusy = true;
	}
	function easeCut(dt) {
		if (writing && letters && progress < letters + 1 && grow >= CFG.wordAfter) {
			progress = calm.matches ? letters + 1 : progress + dt * CFG.writeSpeed;
			cutBusy = true;
		}
		if (!cutBusy) return false;
		const k = calm.matches ? 1 : 1 - Math.exp(-dt * 8);
		let far = 0;
		for (let i = 0; i < cut.length; i++) {
			const goal = wordInk[i] * clamp((progress - turn[i]) * 2.5);
			const d = goal - cut[i];
			if (d > 0.003 || d < -0.003) {
				cut[i] += d * k;
				far = 1;
			} else cut[i] = goal;
			cutBytes[i] = cut[i] * 255;
		}
		cutBusy = far > 0 || (writing && progress < letters + 1);
		return true;
	}

	// ---- WebGL (ground + blades of the original; M = 0: the lawn fills the canvas) ----
	const v3 = (a) => `vec3(${a.map((n) => n.toFixed(4))})`;
	const HEAD = `#version 300 es
precision highp float; precision highp int;
const float W = ${W.toFixed(6)}, SM = ${SM.toFixed(4)}, PI = 3.14159265;
uniform sampler2D uCut, uWind, uLeaf; uniform float uTime, uDark, uGrow;
const vec3 BARE = ${v3(BARE)};
// 0 = still flat green, 1 = grown. "late" holds single blades back a little, so the edge is ragged, not a line
float grownAt(float y, float late) { const float S = ${CFG.growSoft.toFixed(3)}; return smoothstep(0., 1., (uGrow * (1. + S + .25) - y - late * .25) / S); }
vec4 place(vec2 p) { vec2 q = p / vec2(W, 1) * 2. - 1.; return vec4(q.x, -q.y, 0, 1); }
vec3 windAt(vec2 p) { return texture(uWind, p / vec2(W, 1)).xyz; }
float cutAt(vec2 p) { return texture(uCut, p / vec2(W, 1)).r; }
float sunAt(vec2 p, vec3 w) {
  vec2 a = vec2(sin(uTime * .31) * .022 + sin(uTime * .83) * .006, cos(uTime * .27) * .012) + w.xy * .05;
  vec2 b = vec2(sin(uTime * .43 + 2.) * .030, sin(uTime * .37) * .016) + w.xy * .09;
  vec2 box = vec2(W, 1) + 2. * SM;
  float tree = texture(uLeaf, (p - a + SM) / box).r, spray = texture(uLeaf, (p - b + SM) / box).g;
  return 1. - uDark * (1. - (1. - tree * .97) * (1. - spray * .62));
}
vec3 ramp(float s) { return s < .5 ? mix(${v3(GRASS.shade)}, ${v3(GRASS.mid)}, s * 2.) : mix(${v3(GRASS.mid)}, ${v3(GRASS.sun)}, s * 2. - 1.); }
vec3 CUTCOL = ${v3(GRASS.cut)};
`;
	const FLAT = `#version 300 es
precision mediump float; in vec4 vCol; out vec4 o; void main() { o = vCol; }`;
	const GROUND = HEAD + `out vec2 vP;
void main() { vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1); vP = c * vec2(W, 1); gl_Position = place(vP); }`;
	const GROUND_F = HEAD + `in vec2 vP; out vec4 o;
void main() { float s = sunAt(vP, windAt(vP)), c = cutAt(vP); o = vec4(mix(BARE, mix(ramp(s * .8) * .8, CUTCOL * mix(vec3(.55, .66, .52), vec3(.93, .95, .90), s), c), grownAt(vP.y, .5)), 1); }`;
	const BLADE = HEAD + `layout(location = 0) in vec2 aRoot; layout(location = 1) in vec4 aRnd;
uniform float uLen, uWid, uCutH; out vec4 vCol;
void main() {
  float s = float(gl_VertexID >> 1) / ${SEGS}., side = float(gl_VertexID & 1) * 2. - 1.;
  vec3 w = windAt(aRoot);
  float ang = .16 + (aRnd.x + aRnd.y - 1.) * .95;
  vec2 up = vec2(sin(ang), -cos(ang)), across = vec2(-up.y, up.x);
  float len = uLen * (.55 + .75 * aRnd.z);
  float c = max(cutAt(aRoot), .85 * max(cutAt(aRoot + up * len * .5), cutAt(aRoot - up * len * .4)));
  c = smoothstep(.25 + aRnd.w * .3, .65 + aRnd.w * .3, c);
  len *= mix(1., uCutH * (.8 + .4 * aRnd.x), c);
  float grown = grownAt(aRoot.y, aRnd.y);
  len *= grown;
  float flutter = sin(uTime * (5. + aRnd.y * 6.) + aRnd.x * 40.) * (.02 + .07 * w.z);
  vec2 lean = w.xy * (.7 + .7 * aRnd.w) + flutter * across * .6;
  lean /= 1. + .55 * length(lean);
  float k = s - .4;
  vec2 p = aRoot + up * len * k + (across * (aRnd.z - .5) * .5 + lean * 1.2) * len * s * s;
  vec2 dir = normalize(up + (across * (aRnd.z - .5) + lean * 2.4) * s);
  p += vec2(-dir.y, dir.x) * side * uWid * .5 * pow(sin(PI * clamp(s * .9 + .1, 0., 1.)), .7);
  float sun = sunAt(aRoot, w);
  vec3 col = ramp(clamp(sun + (aRnd.w - .5) * .16, 0., 1.));
  col *= .80 + .30 * s + (aRnd.y - .5) * .16;
  col += vec3(.10, .11, .05) * clamp(length(w.xy) * .8, 0., 1.) * s * (.3 + sun);
  float lee = clamp(1. - cutAt(aRoot - vec2(.013, .016)), 0., 1.);
  vec3 mown = CUTCOL * mix(vec3(.60, .70, .60), vec3(1.0), sun) * (.90 + .16 * aRnd.x) * mix(vec3(1.0), vec3(.72, .84, .68), lee);
  col = mix(col, mown, c);
  vCol = vec4(mix(BARE, col, grown), .9); gl_Position = place(p);
}`;

	await breathe();
	// asked for first, checked later: where the browser can, the shaders are built off the page's own thread
	const ask = (vs, fs) => {
		const p = gl.createProgram();
		for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
			const s = gl.createShader(type);
			gl.shaderSource(s, src);
			gl.compileShader(s);
			gl.attachShader(p, s);
		}
		gl.linkProgram(p);
		return p;
	};
	const make = (p) => {
		if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p));
		const u = {};
		for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
			const { name } = gl.getActiveUniform(p, i);
			u[name] = gl.getUniformLocation(p, name);
		}
		return { p, u };
	};
	const parallel = gl.getExtension("KHR_parallel_shader_compile");
	const asked = [ask(GROUND, GROUND_F), ask(BLADE, FLAT)];
	if (parallel)
		for (let i = 0; i < 100 && !gl.isContextLost() && !asked.every((p) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)); i++)
			await new Promise((r) => setTimeout(r, 30));
	const prog = { ground: make(asked[0]), blade: make(asked[1]) };
	await breathe();
	gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
	const texture = (inner, w, h, fmt, type) => {
		const t = gl.createTexture();
		gl.bindTexture(gl.TEXTURE_2D, t);
		gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, null);
		for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
		for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
		return t;
	};
	const tex = {
		cut: texture(gl.R8, CW, CH, gl.RED, gl.UNSIGNED_BYTE),
		wind: texture(gl.RGBA16F, GW, GH, gl.RGBA, gl.FLOAT),
		leaf: texture(gl.RG8, SW, SH, gl.RG, gl.UNSIGNED_BYTE),
	};
	const bladeData = (() => {
		const r = random(3), d = new Float32Array(MAX_BLADES * 6);
		for (let i = 0; i < d.length; i += 6) {
			d[i] = r() * W;
			d[i + 1] = r();
			for (let k = 2; k < 6; k++) d[i + k] = r();
		}
		return d;
	})();
	await breathe();
	const bladeBuf = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, bladeBuf);
	gl.bufferData(gl.ARRAY_BUFFER, bladeData, gl.STATIC_DRAW);
	const vaoNone = gl.createVertexArray(), vaoBlade = gl.createVertexArray();
	gl.bindVertexArray(vaoBlade);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0);
	gl.vertexAttribDivisor(0, 1);
	gl.enableVertexAttribArray(1);
	gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);
	gl.vertexAttribDivisor(1, 1);
	gl.bindVertexArray(null);
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
	const soft = (i) => blur(leafLayers[i], SW, SH, Math.max(1, Math.round(CFG.shadowSoft * (i ? 0.8 : 1))));
	const uploadLeaves = (a = soft(0), b = soft(1)) => {
		const d = new Uint8Array(SW * SH * 2);
		for (let i = 0; i < a.length; i++) {
			d[i * 2] = a[i] * 255;
			d[i * 2 + 1] = b[i] * 255;
		}
		gl.bindTexture(gl.TEXTURE_2D, tex.leaf);
		gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SW, SH, gl.RG, gl.UNSIGNED_BYTE, d);
	};
	{
		await breathe();
		const a = soft(0);
		await breathe();
		const b = soft(1);
		await breathe();
		uploadLeaves(a, b);
		await breathe();
	}
	const uploadCut = () => {
		gl.bindTexture(gl.TEXTURE_2D, tex.cut);
		gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CW, CH, gl.RED, gl.UNSIGNED_BYTE, cutBytes);
	};
	uploadCut();

	// quality: share of the blades drawn. sharp: most device pixels per CSS pixel. every: draw one frame in this many.
	// A slow device goes down these one by one, within half a second or so, until scrolling is smooth.
	let quality = matchMedia("(pointer: coarse)").matches ? 0.7 : 1, sharp = 2, every = 1, still = false, thin = 1, time = 8;
	try {
		const l = JSON.parse(sessionStorage.getItem(LEVEL) || "null");
		if (l) [quality, sharp, every, still] = l;
	} catch {}
	const lighter = (avg) => {
		if (still) return;
		if (avg > 120) (quality = 0.35), (still = true), (dirty = true);
		else if (quality > 0.35) quality = Math.max(0.35, quality * 0.65);
		else if (avg > 40 && sharp > 1) (sharp = sharp > 1.5 ? 1.5 : 1), fit();
		else if (avg > 40 && every < 4) every++;
		else if (avg > 40) (still = true), (dirty = true);
		else return;
		try { sessionStorage.setItem(LEVEL, JSON.stringify([quality, sharp, every, still])); } catch {}
	};
	function draw(groundOnly = false) {
		gl.bindTexture(gl.TEXTURE_2D, tex.wind);
		gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RGBA, gl.FLOAT, windData);
		[tex.cut, tex.wind, tex.leaf].forEach((t, i) => {
			gl.activeTexture(gl.TEXTURE0 + i);
			gl.bindTexture(gl.TEXTURE_2D, t);
		});
		gl.activeTexture(gl.TEXTURE0);
		gl.viewport(0, 0, canvas.width, canvas.height);
		const use = ({ p, u }) => {
			gl.useProgram(p);
			gl.uniform1i(u.uCut, 0);
			gl.uniform1i(u.uWind, 1);
			gl.uniform1i(u.uLeaf, 2);
			gl.uniform1f(u.uTime, time);
			gl.uniform1f(u.uDark, CFG.shadowDark);
			gl.uniform1f(u.uGrow, grow * grow * (3 - 2 * grow)); // eases in and out
			return u;
		};
		// fewer blades on small or slow screens, each a little wider, so the lawn stays as full
		const share = quality / thin, blades = Math.min(MAX_BLADES, (CFG.density * 1000 * WIDER * share) | 0);
		use(prog.ground);
		gl.bindVertexArray(vaoNone);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		if (groundOnly) return;
		const u = use(prog.blade);
		gl.uniform1f(u.uLen, CFG.bladeLength);
		gl.uniform1f(u.uWid, CFG.bladeWidth / share);
		gl.uniform1f(u.uCutH, CFG.cutHeight);
		gl.bindVertexArray(vaoBlade);
		gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEGS + 1) * 2, blades);
	}

	// ---- size, pointer, loop ----
	let dirty = true;
	function fit() {
		const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, sharp);
		canvas.width = Math.max(1, Math.round(r.width * dpr));
		canvas.height = Math.max(1, Math.round(r.height * dpr));
		thin = clamp(1.05 / (CFG.bladeWidth * canvas.height), 1, 2.5); // a blade is never much under one pixel
		dirty = true;
	}
	let last = null;
	const onMove = (e) => {
		const r = canvas.getBoundingClientRect();
		const p = { x: ((e.clientX - r.left) / r.width) * W, y: (e.clientY - r.top) / r.height };
		if (last) brushPast(p.x, p.y, p.x - last.x, p.y - last.y);
		last = p;
	};
	const onLeave = () => (last = null);
	canvas.addEventListener("pointermove", onMove);
	canvas.addEventListener("pointerleave", onLeave);

	let raf = 0, before = 0, slow = 0, frames = 0, turnNo = 0, running = false;
	function frame(now) {
		raf = requestAnimationFrame(frame);
		const gapMs = now - before, dt = Math.min((gapMs * every) / 1000, 0.05);
		before = now;
		if (gl.isContextLost()) return;
		// judged every 12 frames, or sooner when they are very long (a gap from a hidden tab doesn't count: see onShow)
		if (gapMs < 5000) {
			slow += gapMs;
			if (++frames >= 12 || (frames > 1 && slow > 300)) {
				if (slow / frames > 26) lighter(slow / frames);
				slow = frames = 0;
			}
		}
		if (++turnNo % every) return;
		if (still) {
			// no usable graphics chip: a still lawn with its word, drawn again only when its size changes
			if (progress < letters + 1 && writing) {
				progress = letters + 1;
				for (let i = 0; i < cut.length; i++) cutBytes[i] = (cut[i] = wordInk[i]) * 255;
				cutBusy = false;
				uploadCut();
				dirty = true;
			}
			if (dirty) (draw(), (dirty = false));
			return;
		}
		if (easeCut(dt)) {
			uploadCut();
			dirty = true;
		}
		if (grow < 1) {
			grow = Math.min(1, grow + dt / CFG.growTime);
			dirty = true;
		}
		if (!calm.matches) {
			time += dt;
			stepWind(time, dt / 2);
			stepWind(time, dt / 2);
			dirty = true;
		}
		if (dirty) {
			draw();
			dirty = false;
		}
	}
	const resize = () => fit();
	const onShow = () => (before = performance.now());
	document.addEventListener("visibilitychange", onShow);
	addEventListener("resize", resize);
	fit();
	setWord();
	await breathe();
	draw(true); // a first picture, only the ground, so the canvas is never empty. The blades come with the first frame that is seen
	dirty = true;
	if (calm.matches) canvas.animate([{ opacity: 0 }, { opacity: 1 }], 400); // reduced motion: a plain fade, nothing travels

	return {
		/** after CFG[key] changed (the dev Tune panel): redo what that value was baked into */
		retune(key: string) {
			if (key === "shadowSoft") uploadLeaves();
			if (key === "wordHeight" || key === "letterFat") setWord();
			dirty = true;
			if (!running) requestAnimationFrame(() => draw());
		},
		/** W of this lawn (width / height); the caller rebuilds when the strip's shape changes a lot. */
		aspect: W,
		/** on = the strip is on screen. The first time, the mower starts writing the word. */
		run(on: boolean) {
			if (on) writing = true;
			if (on === running) return;
			running = on;
			if (on) {
				before = performance.now();
				raf = requestAnimationFrame(frame);
			} else cancelAnimationFrame(raf);
		},
		destroy() {
			cancelAnimationFrame(raf);
			running = false;
			removeEventListener("resize", resize);
			document.removeEventListener("visibilitychange", onShow);
			canvas.removeEventListener("pointermove", onMove);
			canvas.removeEventListener("pointerleave", onLeave);
			gl.getExtension("WEBGL_lose_context")?.loseContext();
		},
	};
}
