// "Path home" — the 404 meadow. Flowers grow along wherever the pointer wanders;
// left idle, a butterfly leads a ghost path to the home link. Plant enough and a third (yellow) ink is earned.
// Canvas2D paints a soft greyscale scene (ground, the 404, flowers); one WebGL2 pass turns it into a dot screen.

const CONFIG = {
	mode: "riso" as "riso" | "mono", // riso = two spot-ink plates overprinted · mono = the original black/grey screen
	inkA: [255, 72, 176], // riso fluorescent pink — petals
	inkB: [0, 120, 191], // riso blue — stems, grass, ground
	angleB: 1.31, // blue plate's screen angle, rad (~75°)
	misregister: 1.5, // px the blue plate is knocked off the pink
	inkC: [255, 232, 0], // riso yellow — the earned third ink
	angleC: 0, // yellow plate's screen angle
	yellowStart: 30, // flowers you've planted before yellow starts to show…
	yellowFull: 140, // …and by when it's fully in
	butterfly: true, // a riso butterfly trails you and leads the way home when you idle
	butterflySize: 1.8,
	butterflySpeed: 0.7, // how quickly its wandering course drifts across the screen
	butterflyCruise: 70, // px/s top speed in free flight
	butterflySow: 55, // px of flight per flower it sows
	butterflyRest: 5, // s it rests on the home link before taking off again
	cell: 6, // halftone cell, CSS px
	angle: 0.26, // screen angle, rad (~15°) — the pink / mono plate
	sceneScale: 0.5, // scene canvas resolution vs CSS px
	spacing: 34, // px of travel per new flower
	scatter: 30, // how far flowers land either side of the path
	maxFlowers: 220, // past this the oldest wilt
	growTime: 1.6, // s from seed to full bloom
	wiltTime: 2.5,
	wind: 1,
	push: 90, // px radius in which flowers lean away from the pointer
	pauseBloom: 0.6, // s of stillness before a big flower opens under the pointer
	idleDelay: 3, // s before the ghost path heads home
	ghostSpeed: 230, // px/s (the meander eats about a third of it)
	digitTone: 0.5, // darkness of the printed 404 (0 paper → 1 ink)
};

const INK = [17, 17, 17]; // --black-900
const MID = [89, 89, 89]; // --grey-600

type Kind = "daisy" | "poppy" | "bell" | "grass";
type Flower = {
	x: number;
	y: number;
	born: number;
	dying: number; // time wilting began, or -1
	kind: Kind;
	h: number; // stem height
	r: number; // head radius
	n: number; // petals
	tone: number; // petal darkness
	blend: number; // share of blue in the petals (0 = pure pink, else a purple overprint)
	warm: 0 | 1 | 2; // once yellow is earned: 0 stays pink, 1 turns orange, 2 turns yellow
	lean: number;
	phase: number;
};

const VERT = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

// rotated dot screen: each cell samples the scene at its centre, dot area ∝ darkness
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uDpr, uCell, uAngle, uAngleB, uAngleC, uRiso, uMis, uPlates, uBand, uBandStep, uBandH;
uniform vec3 uInk, uMid, uInkA, uInkB, uInkC;
out vec4 outColor;

// one plate: sample its band of the scene at each cell centre → (dot coverage, density seen)
vec2 plate(vec2 p, float ang, float idx){
	float c = cos(ang), s = sin(ang);
	mat2 R = mat2(c, -s, s, c);
	vec2 q = R*p/uCell;
	vec2 centre = transpose(R)*((floor(q) + 0.5)*uCell);
	vec2 uv = clamp(centre/uRes, 0.0, 1.0);
	uv.y = clamp(uv.y, uBand, 1.0 - uBand);                       // stay inside this plate's band
	uv.y = idx*uBandStep + uv.y*uBandH;                           // plates are bands of the scene canvas, gaps between
	float d = clamp(1.0 - texture(uScene, uv).r, 0.0, 1.0);
	float r = sqrt(d)*0.62;
	float aa = 1.2/uCell;
	return vec2(smoothstep(r + aa, r - aa, length(fract(q) - 0.5))*step(0.025, d), d);
}

void main(){
	vec2 p = gl_FragCoord.xy/uDpr; p.y = uRes.y - p.y;          // CSS px, y down
	if(uRiso < 0.5){
		vec2 k = plate(p, uAngle, 0.0);
		vec3 ink = mix(uMid, uInk, smoothstep(0.3, 0.65, k.y));
		outColor = vec4(mix(vec3(1.0), ink, k.x), 1.0);
		return;
	}
	// riso: pink, blue and yellow plates (stacked bands), inks multiply where they overlap
	float a = plate(p, uAngle, 0.0).x;
	float b = plate(p + vec2(uMis, -uMis*0.6), uAngleB, 1.0).x;          // blue plate off register
	float y = plate(p + vec2(-uMis*0.5, uMis*0.4), uAngleC, 2.0).x;      // yellow slips the other way
	outColor = vec4(mix(vec3(1.0), uInkA, a)*mix(vec3(1.0), uInkB, b)*mix(vec3(1.0), uInkC, y), 1.0);
}`;

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const grey = (dark: number) => {
	const v = Math.round(255*(1 - dark));
	return `rgb(${v},${v},${v})`;
};
const RISO = CONFIG.mode === "riso";
const PLATES = RISO ? 3 : 1;

export async function startHalftonePath(canvas: HTMLCanvasElement, digits: HTMLElement, home: HTMLElement, reduceMotion: boolean) {
	const gl = canvas.getContext("webgl2", { antialias: false });
	if (!gl) return false;

	// ── WebGL ──
	const shader = (type: number, src: string) => {
		const sh = gl.createShader(type)!;
		gl.shaderSource(sh, src);
		gl.compileShader(sh);
		if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
		return sh;
	};
	const prog = gl.createProgram()!;
	gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
	gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
	gl.linkProgram(prog);
	gl.useProgram(prog);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const aPos = gl.getAttribLocation(prog, "aPos");
	gl.enableVertexAttribArray(aPos);
	gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
	const tex = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, tex);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	const U = (name: string) => gl.getUniformLocation(prog, name);
	gl.uniform1f(U("uCell"), CONFIG.cell);
	gl.uniform1f(U("uAngle"), CONFIG.angle);
	gl.uniform3f(U("uInk"), INK[0]/255, INK[1]/255, INK[2]/255);
	gl.uniform3f(U("uMid"), MID[0]/255, MID[1]/255, MID[2]/255);
	gl.uniform1f(U("uRiso"), RISO ? 1 : 0);
	gl.uniform1f(U("uPlates"), PLATES);
	gl.uniform1f(U("uAngleB"), CONFIG.angleB);
	gl.uniform1f(U("uMis"), CONFIG.misregister);
	gl.uniform3f(U("uInkA"), CONFIG.inkA[0]/255, CONFIG.inkA[1]/255, CONFIG.inkA[2]/255);
	gl.uniform3f(U("uInkB"), CONFIG.inkB[0]/255, CONFIG.inkB[1]/255, CONFIG.inkB[2]/255);
	gl.uniform3f(U("uInkC"), CONFIG.inkC[0]/255, CONFIG.inkC[1]/255, CONFIG.inkC[2]/255);
	gl.uniform1f(U("uAngleC"), CONFIG.angleC);

	// ── scene ──
	const scene = document.createElement("canvas");
	const ctx = scene.getContext("2d")!;
	const ground = document.createElement("canvas");
	let W = 0, H = 0, dpr = 1, plateH = 0, bandStep = 0;
	// riso: the scene canvas stacks greyscale plates (pink, blue, yellow bands), so every draw is plain
	// source-over. A Canvas2D 'multiply' blend made Chrome copy the canvas per shape: 6 → 14 ms frames at 200 flowers.
	const S = CONFIG.sceneScale;
	const toPlate = (i: number) => ctx.setTransform(S, 0, 0, S, 0, i*bandStep);
	// draw once per ink: a = pink, b = blue, c = yellow plate (mono draws the strongest as grey)
	const paint = (a: number, b: number, c: number, draw: (style: string) => void) => {
		if (!RISO) return draw(grey(Math.max(a, b, c)));
		if (a > 0.01) { toPlate(0); draw(grey(a)); }
		if (b > 0.01) { toPlate(1); draw(grey(b)); }
		if (c > 0.01) { toPlate(2); draw(grey(c)); }
	};

	function resize() {
		W = innerWidth;
		H = innerHeight;
		dpr = Math.min(devicePixelRatio, 2);
		canvas.width = Math.round(W*dpr);
		canvas.height = Math.round(H*dpr);
		gl!.viewport(0, 0, canvas.width, canvas.height);
		gl!.uniform2f(U("uRes"), W, H);
		gl!.uniform1f(U("uDpr"), dpr);
		scene.width = ground.width = Math.round(W*S);
		plateH = ground.height = Math.round(H*S);
		// an empty gap between plate bands: a flower grown above the top of the screen spills into the gap,
		// not into the bottom of the plate before it (which showed as stray dots in the bottom corner)
		const gap = PLATES > 1 ? Math.round(240*S) : 0;
		bandStep = plateH + gap;
		scene.height = plateH*PLATES + gap*(PLATES - 1);
		gl!.uniform1f(U("uBand"), 1.5/plateH);   // 1.5 texels of margin inside each band
		gl!.uniform1f(U("uBandStep"), bandStep/scene.height);
		gl!.uniform1f(U("uBandH"), plateH/scene.height);
		// bare ground: faint uneven patches → the smallest dots
		const g = ground.getContext("2d")!;
		g.fillStyle = "#fff";
		g.fillRect(0, 0, ground.width, ground.height);
		g.scale(CONFIG.sceneScale, CONFIG.sceneScale);
		for (let i = 0; i < (W*H)/9000; i++) {
			g.fillStyle = `rgba(0,0,0,${0.012 + Math.random()*0.022})`;
			g.beginPath();
			g.ellipse(Math.random()*W, Math.random()*H, 20 + Math.random()*60, 10 + Math.random()*30, 0, 0, 7);
			g.fill();
		}
	}
	resize();
	addEventListener("resize", resize);
	await document.fonts.load('400 200px "Google Sans Flex"').catch(() => {});

	// ── flowers ──
	const flowers: Flower[] = [];
	const now = () => performance.now()/1000;
	let earned = 0, reveal = 0; // flowers you planted yourself → how much of the yellow plate is showing

	function plant(x: number, y: number, speed = 0.5, big = false, born = now()) {
		const kinds: Kind[] = ["daisy", "daisy", "poppy", "bell", "grass", "grass"];
		const kind = big ? "poppy" : kinds[Math.floor(Math.random()*kinds.length)];
		const s = big ? 1.9 : 1;
		const f: Flower = {
			x, y, born, dying: -1, kind,
			h: (55 + Math.random()*55)*(0.8 + Math.min(speed, 2)*0.35)*(big ? 1.3 : 1),
			r: (kind === "poppy" ? 13 : 11)*(0.8 + Math.random()*0.5)*s,
			n: kind === "daisy" ? 9 + Math.floor(Math.random()*5) : kind === "poppy" ? 5 : 3,
			tone: 0.35 + Math.random()*0.4,
			blend: Math.random() < 0.2 ? 0.6 : 0,
			warm: Math.random() < 0.55 ? 0 : Math.random() < 0.55 ? 1 : 2,
			lean: (Math.random() - 0.5)*0.35,
			phase: Math.random()*6.28,
		};
		// keep sorted by base y so nearer (lower) flowers overlap farther ones
		let i = flowers.length;
		while (i > 0 && flowers[i - 1].y > y) i--;
		flowers.splice(i, 0, f);
		const alive = flowers.filter((o) => o.dying < 0);
		if (alive.length > CONFIG.maxFlowers) {
			const oldest = alive.reduce((a, b) => (a.born < b.born ? a : b));
			oldest.dying = born;
		}
	}

	// a walker turns any moving point (pointer or ghost) into planted flowers along its trail
	const walker = (earns: boolean, spacing = CONFIG.spacing) => {
		let lx = NaN, ly = NaN, acc = 0;
		return {
			reset() { lx = NaN; },
			step(x: number, y: number, speed: number, born?: number) {
				if (Number.isNaN(lx)) { lx = x; ly = y; return; }
				const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy);
				if (d > 240) { lx = x; ly = y; return; }   // a jump (new touch, re-entering the window), not a walk
				const start = acc;
				acc += d;
				let k = 0;
				while (acc >= spacing && d > 0) {
					acc -= spacing;
					// spread along the segment walked this event, not piled on its end point
					const u = Math.min(1, (spacing*++k - start)/d);
					const nx = -dy/d, ny = dx/d, off = (Math.random() - 0.5)*2*CONFIG.scatter;
					plant(lx + dx*u + nx*off, ly + dy*u + ny*off + 20, speed, false, born);
					if (earns) earned++;
				}
				lx = x; ly = y;
			},
		};
	};

	function drawFlower(f: Flower, t: number, px: number, py: number) {
		const g = ease((t - f.born)/CONFIG.growTime);
		const wilt = f.dying < 0 ? 0 : Math.min(1, (t - f.dying)/CONFIG.wiltTime);
		const stem = ease(g*1.6), open = ease((g - 0.45)/0.55)*(1 - wilt);
		// sway: wind + lean away from the pointer + droop when wilting
		let sway = f.lean + Math.sin(t*1.3*CONFIG.wind + f.x*0.012 + f.phase)*0.07*CONFIG.wind;
		const dx = f.x - px, dy = f.y - f.h - py, dist = Math.hypot(dx, dy);
		if (dist < CONFIG.push) sway += Math.sign(dx)*0.45*(1 - dist/CONFIG.push);
		sway += wilt*0.9*Math.sign(f.lean || 1);
		const h = f.h*stem*(1 - wilt*0.3);
		const tx = f.x + Math.sin(sway)*h, ty = f.y - Math.cos(sway)*h;

		ctx.globalAlpha = 1 - wilt;
		if (f.kind === "grass") {
			paint(0, 0.55 - 0.1*reveal, 0.6*reveal, (st) => {   // blue grass, overprinted green once yellow is earned
				ctx.strokeStyle = st;
				ctx.lineWidth = 2;
				for (let i = -2; i <= 2; i++) {
					ctx.beginPath();
					ctx.moveTo(f.x + i*3, f.y);
					ctx.quadraticCurveTo(f.x + i*5, f.y - h*0.3, f.x + i*9 + Math.sin(sway)*h*0.5, f.y - h*0.45*(1 - Math.abs(i)*0.12));
					ctx.stroke();
				}
			});
			ctx.globalAlpha = 1;
			return;
		}
		// stem + one leaf
		paint(0, 0.6, 0.45*reveal, (st) => {
			ctx.strokeStyle = st;
			ctx.lineWidth = 2.4;
			ctx.beginPath();
			ctx.moveTo(f.x, f.y);
			ctx.quadraticCurveTo(f.x + Math.sin(sway*0.4)*h*0.5, f.y - h*0.55, tx, ty);
			ctx.stroke();
		});
		if (stem > 0.5) paint(0, 0.5, 0.55*reveal, (st) => {
			ctx.fillStyle = st;
			ctx.beginPath();
			ctx.ellipse(f.x + Math.sin(sway*0.4)*h*0.3 + 7, f.y - h*0.35, 9*stem, 3.5*stem, -0.6, 0, 7);
			ctx.fill();
		});
		if (open <= 0.01) { ctx.globalAlpha = 1; return; }
		// head
		const r = f.r*open;
		// petals: pink, or (as yellow is earned) orange = pink + yellow, or pink fading into pure yellow
		const fade = f.warm === 2 ? 1 - reveal : 1;
		const petalY = f.warm === 1 ? 0.8*f.tone*reveal : f.warm === 2 ? 1.1*f.tone*reveal : 0;
		paint(f.tone*fade, f.tone*f.blend*fade, petalY, (st) => {
			ctx.fillStyle = st;
			for (let i = 0; i < f.n; i++) {
				const a = (i/f.n)*Math.PI*2 + f.phase + sway;
				ctx.beginPath();
				if (f.kind === "daisy") ctx.ellipse(tx + Math.cos(a)*r*0.75, ty + Math.sin(a)*r*0.75, r*0.62, r*0.2, a, 0, 7);
				else if (f.kind === "poppy") ctx.ellipse(tx + Math.cos(a)*r*0.5, ty + Math.sin(a)*r*0.5, r*0.62, r*0.5, a, 0, 7);
				else ctx.ellipse(tx + Math.cos(a)*r*0.3, ty + Math.sin(a)*r*0.3 + r*0.2, r*0.42, r*0.6, a*0.3, 0, 7);
				ctx.fill();
			}
		});
		const ct = f.tone + 0.15;   // centres: bells keep their petal ink, the rest go purple → gold as yellow is earned
		const bell = f.kind === "bell";
		paint(bell ? ct*fade : 0.88*(1 - 0.7*reveal), bell ? ct*f.blend*fade : 0.55*(1 - reveal), bell ? petalY : 0.9*reveal, (st) => {
			ctx.fillStyle = st;
			ctx.beginPath();
			ctx.arc(tx, ty, r*(f.kind === "poppy" ? 0.3 : 0.24), 0, 7);
			ctx.fill();
		});
		ctx.globalAlpha = 1;
	}

	// ── input ──
	const pointer = walker(true), ghost = walker(false);
	let px = -1e4, py = -1e4, lastMove = now(), lastPx = 0, lastPy = 0, lastT = now(), bloomed = true, moved = false;
	let gx = 0, gy = 0, ghostOn = false, ghostDone = false;
	const onMove = (e: PointerEvent) => {
		const t = now(), d = Math.hypot(e.clientX - lastPx, e.clientY - lastPy);
		const speed = d/Math.max(1, (t - lastT)*1000);
		px = e.clientX; py = e.clientY;
		pointer.step(px, py, speed);
		if (d > 4) { lastMove = t; bloomed = false; ghostOn = false; ghostDone = false; ghost.reset(); landedAt = -1; }
		lastPx = px; lastPy = py; lastT = t;
		if (!moved) { moved = true; document.body.classList.add("wandering"); }
	};
	addEventListener("pointermove", onMove, { passive: true });
	addEventListener("pointerdown", (e) => {
		if ((e.target as HTMLElement).closest("a")) return;
		for (let i = 0; i < 6; i++) plant(e.clientX + (Math.random() - 0.5)*70, e.clientY + (Math.random() - 0.5)*40 + 20, 0.6);
		earned += 6;
	}, { passive: true });

	const homeCentre = () => {
		const r = home.getBoundingClientRect();
		return [r.left + r.width/2, r.top - 10];
	};
	const digitsCentre = () => {
		const r = digits.getBoundingClientRect();
		return [r.left + r.width*0.6, r.bottom + 10];
	};
	// ghost path: meanders from wherever you left off toward the home link
	function ghostStep(dt: number, t: number, born?: number) {
		const [hx, hy] = homeCentre();
		const dx = hx - gx, dy = hy - gy, d = Math.hypot(dx, dy);
		if (d < 24) { ghostOn = false; ghostDone = true; home.classList.add("beckon"); return; }
		const ux = dx/d, uy = dy/d, wob = Math.sin(t*2.1)*0.8;
		gx += (ux - uy*wob)*CONFIG.ghostSpeed*dt;
		gy += (uy + ux*wob)*CONFIG.ghostSpeed*dt;
		ghost.step(gx, gy, 0.5, born);
	}

	// ── butterfly: wanders the whole screen sowing flowers beneath it; when you idle it leads the ghost path
	//    home, rests on the link for a few seconds, then takes off and wanders again ──
	let bx = 0, by = 0, bvx = 0, bvy = 0, bHead = 0, landedAt = -1, bLanded = false;
	const sower = walker(false, CONFIG.butterflySow);                    // its flowers don't earn the yellow
	// a slow, never-repeating loop round the screen (mismatched sine periods), kept inside a margin
	const wanderAt = (t: number): [number, number] => {
		const m = 80;
		const u = 0.5 + 0.32*Math.sin(t*0.11 + 1.3) + 0.16*Math.sin(t*0.29 + 4.1);
		const v = 0.5 + 0.3*Math.sin(t*0.083 + 0.4) + 0.16*Math.cos(t*0.23 + 2.2);
		return [m + u*(innerWidth - 2*m), m + v*(innerHeight - 2*m)];
	};
	function butterflyStep(dt: number, t: number) {
		let tx: number, ty: number, maxV: number, turn: number, sowing = false;
		const resting = landedAt >= 0 && t - landedAt < CONFIG.butterflyRest;
		if (ghostDone && (landedAt < 0 || resting)) {                       // landing on / resting at "← back home"
			const r = home.getBoundingClientRect();
			tx = r.left - 26; ty = r.top + r.height*0.45; maxV = 120; turn = 2.5; // just left of the arrow, clear of the note
			if (landedAt < 0 && Math.hypot(tx - bx, ty - by) < 6) landedAt = t;
		} else if (ghostOn) {                                                // a little ahead of the path it's growing
			const [hx, hy] = homeCentre(), d = Math.hypot(hx - gx, hy - gy) || 1;
			tx = gx + (hx - gx)/d*40; ty = gy + (hy - gy)/d*40 - 50; maxV = 260; turn = 3;
		} else {                                                             // free flight: a slow cruise
			[tx, ty] = wanderAt(t*CONFIG.butterflySpeed); maxV = CONFIG.butterflyCruise; turn = 1.2; sowing = true;
		}
		bLanded = resting;
		// steer: head for the target at cruising speed, slow on arrival, ease into every change of direction
		const dx = tx - bx, dy = ty - by, dist = Math.hypot(dx, dy) || 1;
		const v = Math.min(maxV, dist*1.5);
		const ease = 1 - Math.exp(-dt*turn);
		bvx += (dx/dist*v - bvx)*ease;
		bvy += (dy/dist*v - bvy)*ease;
		bx += bvx*dt;
		by += bvy*dt;
		const want = bLanded ? 0 : Math.atan2(bvy, bvx) + Math.PI/2;
		bHead += Math.atan2(Math.sin(want - bHead), Math.cos(want - bHead))*Math.min(1, dt*2.5);
		// flowers spring up on the ground below where it flies
		if (sowing) sower.step(bx, by + 46, 0.45);
		else sower.reset();
	}
	function drawButterfly(t: number) {
		const s = CONFIG.butterflySize, landed = bLanded;
		// unhurried wingbeats, with every so often a glide on open wings
		const glide = Math.max(0, Math.sin(t*0.55) - 0.6)/0.4;
		const beat = 0.3 + 0.7*Math.abs(Math.sin(t*6.5));
		const flap = landed ? 0.6 + 0.4*Math.abs(Math.sin(t*1.6)) : beat + (0.9 - beat)*glide;
		// a soft up-and-down bob as it flies (drawn only, the path itself stays smooth)
		const bob = landed ? 0 : Math.sin(t*2.1)*4 + Math.sin(t*0.8)*3;
		const c = Math.cos(bHead), sn = Math.sin(bHead);
		const at = (lx: number, ly: number) => [bx + lx*c - ly*sn, by + bob + lx*sn + ly*c];   // body-local → screen
		const wing = (side: number, upper: boolean) => {
			const [wx, wy] = at(side*(upper ? 11 : 8)*s*flap, (upper ? -5 : 7)*s);
			ctx.beginPath();
			ctx.ellipse(wx, wy, (upper ? 13 : 9)*s*flap, (upper ? 10 : 8)*s, bHead + side*(upper ? -0.35 : 0.4), 0, 7);
			ctx.fill();
		};
		paint(0.75, 0, 0, (st) => { ctx.fillStyle = st; wing(-1, true); wing(1, true); });     // pink upper wings
		paint(0.5, 0.35, 0, (st) => { ctx.fillStyle = st; wing(-1, false); wing(1, false); }); // purple lower wings
		paint(0, 0, 0.95*reveal, (st) => {                                                     // earned yellow eyespots
			ctx.fillStyle = st;
			for (const side of [-1, 1]) {
				const [ex, ey] = at(side*12*s*flap, -6*s);
				ctx.beginPath();
				ctx.arc(ex, ey, 4*s*flap, 0, 7);
				ctx.fill();
			}
		});
		paint(0, 0.9, 0, (st) => {                                                             // blue body
			const [ax, ay] = at(0, -11*s), [zx, zy] = at(0, 11*s);
			ctx.strokeStyle = st;
			ctx.lineWidth = 3*s;
			ctx.beginPath();
			ctx.moveTo(ax, ay);
			ctx.lineTo(zx, zy);
			ctx.stroke();
		});
	}

	// ── draw ──
	// ?perf → per-stage frame timings (ms, smoothed) in a corner overlay, also on window.__perf
	const PERF = new URLSearchParams(location.search).has("perf");
	const perf = { scene: 0, upload: 0, gpu: 0, frame: 0, flowers: 0 };
	const perfEl = PERF ? Object.assign(document.body.appendChild(document.createElement("pre")), { style: "position:fixed;top:8px;right:8px;margin:0;font:11px monospace;background:#fff;z-index:9" }) : null;
	const ema = (k: keyof typeof perf, v: number) => (perf[k] += (v - perf[k])*0.1);

	function render(t: number) {
		const p0 = performance.now();
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.fillStyle = "#fff";
		ctx.fillRect(0, 0, scene.width, scene.height);
		ctx.drawImage(ground, 0, (RISO ? 1 : 0)*bandStep);   // ground speckle on the blue plate (or the only one)
		toPlate(0);
		// the 404, printed where the (transparent) HTML heading sits
		const cs = getComputedStyle(digits), r = digits.getBoundingClientRect();
		ctx.font = `400 ${cs.fontSize} "Google Sans Flex"`;
		(ctx as any).letterSpacing = cs.letterSpacing;
		ctx.textBaseline = "middle";
		const text = digits.textContent ?? "404", ty = r.top + r.height/2;
		if (RISO) {
			// blue and pink pulls of the same type, a hair apart
			toPlate(1);
			ctx.fillStyle = grey(CONFIG.digitTone);
			ctx.fillText(text, r.left, ty);
			toPlate(0);
			ctx.fillStyle = grey(CONFIG.digitTone*0.8);
			ctx.fillText(text, r.left + 5, ty + 3);
		} else {
			ctx.fillStyle = grey(CONFIG.digitTone);
			ctx.fillText(text, r.left, ty);
		}
		for (const f of flowers) drawFlower(f, t, px, py);
		if (CONFIG.butterfly) drawButterfly(t);
		// drop fully wilted
		for (let i = flowers.length - 1; i >= 0; i--) if (flowers[i].dying >= 0 && t - flowers[i].dying > CONFIG.wiltTime) flowers.splice(i, 1);

		const p1 = performance.now();
		gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, scene);
		if (PERF) gl!.finish();
		const p2 = performance.now();
		gl!.drawArrays(gl!.TRIANGLES, 0, 3);
		if (PERF) {
			gl!.finish();
			const p3 = performance.now();
			ema("scene", p1 - p0); ema("upload", p2 - p1); ema("gpu", p3 - p2); perf.flowers = flowers.length;
			(window as any).__perf = perf;
			perfEl!.textContent = Object.entries(perf).map(([k, v]) => `${k.padEnd(8)}${v.toFixed(1)}`).join("\n");
		}
	}

	if (reduceMotion) {
		// a still, already-grown path from the 404 to the home link
		[gx, gy] = digitsCentre();
		for (let i = 0; i < 4000 && !ghostDone; i++) { ghostOn = true; ghostStep(1/60, i/60, -100); }
		reveal = 1; // full colour, butterfly resting on the link
		const r = home.getBoundingClientRect();
		[bx, by] = [r.left - 26, r.top + r.height*0.45];
		render(0);
		addEventListener("resize", () => render(0));
		return true;
	}

	[bx, by] = digitsCentre();
	by -= 120;
	let prev = now();
	function frame() {
		const t = now(), dt = Math.min(0.05, t - prev);
		if (PERF) ema("frame", dt*1000);
		prev = t;
		// pause under the pointer → one big flower
		if (!bloomed && moved && t - lastMove > CONFIG.pauseBloom) { plant(px, py + 20, 0.4, true); bloomed = true; earned++; }
		const want = Math.min(1, Math.max(0, (earned - CONFIG.yellowStart)/(CONFIG.yellowFull - CONFIG.yellowStart)));
		reveal += (want - reveal)*Math.min(1, dt*0.8);
		// idle → ghost path heads home
		if (!ghostOn && !ghostDone && t - lastMove > CONFIG.idleDelay) {
			ghostOn = true;
			[gx, gy] = moved ? [px, py] : digitsCentre();
		}
		if (ghostOn) ghostStep(dt, t);
		if (CONFIG.butterfly) butterflyStep(dt, t);
		render(t);
		requestAnimationFrame(frame);
	}
	requestAnimationFrame(frame);
	return true;
}
