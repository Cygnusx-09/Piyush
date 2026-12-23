// /lab hero: the word "Lab." made of particles. Each one steers back to its home pixel and flees the cursor
// (Craig Reynolds' "arrive" + "flee" steering). Port of the Lab site's sketch.js (p5.js, W:\Creative\P5text) to a plain 2D
// canvas, 2026-12-23: same numbers, no p5, and Google Sans Flex instead of Satoshi (the site's one font).
// Differences from the original: the loop sleeps once every particle is home and wakes on the next pointer move, it only
// runs while the hero is on screen, and the cursor counts as gone when it leaves the page.
// 2026-12-23: drawn as a random stipple (STIPPLE) after the P of his Pluribus title-card reference; HERO.look = "solid" is the Lab site's look.

export const HERO = {
	text: "Lab.",
	size: 184, // px, wide screens. Under 600px wide: 20% of the width + 32
	weight: 700,
	dot: 1, // sampling step and particle size, px
	maxSpeed: 1, // px/frame, how fast a dot can move (his final, 2026-12-23; was 20, then 6)
	maxForce: 0.9, // how hard it can steer (his final; was 0.5)
	mouseRadius: 24, // px: particles inside it flee (his final; was 45)
	homeLoyalty: 0.8, // how hard they pull home
	mouseFear: 2.0, // how hard they flee
	color: "rgb(245, 245, 245)",
	rest: 0.02, // px/frame: below this for every particle, the loop sleeps (only when vibrate is 0)
	// Each dot gets a small random kick every frame and its pull home holds it, so it trembles in place like an atom
	// (his ask, 2026-12-23: "keep the dots moving like atoms, a little vibration"). px/frame; 0 = still once home.
	// Off under reduced motion.
	vibrate: 0.45, // his final (was 0.35)
	// "stipple" = loose random dots, like the P of the Pluribus title card (his ref, 2026-12-23: the P only, not the
	// ringed letters). "solid" = every pixel, as on the Lab site.
	look: "stipple" as "stipple" | "solid",
};

// Stipple, two layouts:
// "phyllotaxis" (his ask, 2026-12-23: "no rhythm … add harmony, a little sparse, no random gaps, put some math behind
// it"): the sunflower's seed pattern (Vogel 1979). Dot n sits at radius spacing·√n and angle n × the golden angle
// (137.508°, 360° / φ²) round the word's centre, and only dots that land inside the letters are kept. Every dot gets
// the same room, so the density is even with no clumps or holes, and the spiral arms (Fibonacci counts: 13, 21, 34, 55…)
// run through all four letters as one rhythm.
// "random": the earlier look, each pixel kept by chance in soft patches, nudged off the grid.
export const STIPPLE = {
	layout: "phyllotaxis" as "phyllotaxis" | "random",
	spacing: 2.8, // phyllotaxis: px (his final; was 2.6). Neighbouring dots end up about 1.8 × this apart. Higher = sparser
	centre: [0.5, 0.55], // phyllotaxis: where the spiral starts, as a share of the word's width and the font size
	dot: 2.1, // px, each dot's size (his final, 2026-12-23; was 1.6, then 2.4)
	base: 0.14, // random: (was 0.3; "reduce the number of dots") share of the word's pixels that get a dot (0-1): lower = sparser, more grain
	clump: 0.12, // how uneven: patches get up to this much more or less. 0 = perfectly even grain
	clumpSize: 40, // px, about how big a patch is
	jitter: 0.8, // random: px a dot moves off its pixel at most
};

// Breath (his ask, 2026-12-23: "with the constant vibration, also add a breathing to the whole text"): every dot's home
// moves out from the word's centre and back on a slow sine, so the word inhales and exhales, and the dots swell a
// little at the top of the breath. The tremble rides on top. Off under reduced motion. Localhost sliders: hero-panel.ts.
export const BREATH = {
	depth: 0, // how much the word grows at the top of the breath (0.03 = 3%). His final: 0 (he meant a wave, below)
	seconds: 4, // one whole breath, in and out
	swell: 0.25, // how much bigger the dots get at the top of the breath
};

// Wave (his ask, 2026-12-23: "the dots as a whole move like a wave or a rhythm"): crests run through the dots, each dot
// bobs a few px and swells as one passes. Added where the dot is drawn, not to its home, so the slow cursor physics
// never has to chase it. Off under reduced motion. Sliders: hero-panel.ts.
export const WAVE = {
	amp: 2, // px each dot bobs up and down (0 = no wave)
	length: 140, // px between two crests
	seconds: 2.6, // time for one crest to pass a dot: lower = faster rhythm
	swell: 0.3, // how much bigger a dot gets on the crest (0.3 = 30%)
	ripple: 0, // 0 = crests travel left to right; 1 = they ripple out from the word's centre (follows the sunflower spiral)
};

// 3D (his ask, 2026-12-23: "transform the whole text in 3d", both ways):
// SPACE ("B") = each dot gets a depth and is drawn in perspective, so the word turns toward the cursor like a held
// object: near dots draw bigger, far ones smaller, and they slide past each other (parallax).
// CARD ("A") = the whole canvas also tilts as a flat card (CSS perspective). Either at 0 = off.
// The cursor's push on the dots is still worked out flat, so with a big tilt it lands a little off. Reduced motion: no
// tilt or spin. Sliders: hero-panel.ts.
export const SPACE = {
	follow: 0, // 1 = the word (and the card) turn with the cursor; 0 = hold still at the Shape angles ("keep the rotation static until i fix the sliders", 2026-12-23)
	tilt: 12, // degrees the word turns at most when the cursor is at the screen's edge
	thickness: 0, // px: how deep the word is
	// "dome" = the word bulges toward you, smoothly, so neighbours share a depth and the sunflower rhythm survives a turn.
	// "scatter" = each dot its own depth (golden-ratio spread): a cloud, but the rhythm breaks up when it turns.
	shape: "dome" as "dome" | "scatter",
	perspective: 250, // px: the eye's distance. Lower = stronger near/far difference
	spin: 9, // degrees/second it keeps turning on its own (0 = only follows the cursor)
	waveDepth: 0.85, // 0 = the wave bobs the dots up and down; 1 = it pushes them toward and away from you
	ease: 0.04, // how quickly the turn catches up with the cursor (share of the gap closed per frame)
};
// Fixed shape of the word ("also skew and all that", 2026-12-23), applied to where each dot sits, so the dots stay
// round. Order: stretch and skew, then roll, then the 3D turn (fixed angles + the cursor), then perspective. All 0 / 1 = off.
// his final numbers for all of these, 2026-12-23 (set with the slider panel)
export const SHAPE = {
	skewX: 0, // degrees: slants the word sideways, like italics (positive leans right)
	skewY: 9, // degrees: tilts the baseline up or down
	scaleX: 1, // stretch wider (>1) or narrower
	scaleY: 1, // stretch taller or shorter
	roll: 1, // degrees: rotates the word flat on the screen
	turnX: 16, // degrees: fixed tilt back (positive) or forward; the cursor adds to it
	turnY: 80, // degrees: fixed turn left/right; the cursor adds to it
};
export const CARD = {
	tilt: 8, // degrees the flat canvas tilts at most
	perspective: 1200, // px
};

export function labHero(host: HTMLElement) {
	const canvas = document.createElement("canvas");
	canvas.setAttribute("aria-hidden", "true");
	host.prepend(canvas);
	const ctx = canvas.getContext("2d")!;
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

	let W = 0, H = 0, dpr = 1, fontSize = 0, ox = 0, oy = 0, n = 0;
	let hx = new Float32Array(0), hy = hx, px = hx, py = hx, vx = hx, vy = hx;
	let mx = -1e5, my = -1e5; // cursor, in text space (far away = no cursor)
	let running = false, visible = true, ready = false;
	let bcx = 0, bcy = 0; // the word's centre: what it breathes around
	let zd = new Float32Array(0); // each dot's depth
	let tx = 0, ty = 0, ex = 0, ey = 0, spun = 0, lastT = 0; // cursor on screen (-1..1), the eased turn, the auto spin

	const font = () => `${HERO.weight} ${fontSize}px "Google Sans Flex"`;

	async function layout() {
		W = host.clientWidth;
		H = host.clientHeight;
		dpr = Math.min(devicePixelRatio || 1, 2); // 2x is as crisp on retina; skips 3x phone overdraw
		canvas.width = W * dpr;
		canvas.height = H * dpr;
		if (W < 600) {
			fontSize = W * 0.2 + 32;
			ox = W * 0.06; // the page's side padding on phones
		} else {
			fontSize = HERO.size;
			ox = 60;
		}
		oy = H * 0.35;
		await document.fonts.load(font());
		sample();
		ready = true;
		wake();
	}

	// draw the word once, off screen, and put a particle on every lit pixel
	function sample() {
		const off = document.createElement("canvas");
		off.width = W;
		off.height = H;
		const o = off.getContext("2d", { willReadFrequently: true })!;
		o.font = font();
		o.textBaseline = "top";
		o.fillStyle = "#fff";
		o.fillText(HERO.text, 0, 0);
		const data = o.getImageData(0, 0, W, H).data;
		const xs: number[] = [], ys: number[] = [];
		const S = STIPPLE, dotted = HERO.look === "stipple";
		bcx = o.measureText(HERO.text).width / 2;
		bcy = fontSize * 0.55;
		const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && data[(Math.round(x) + Math.round(y) * W) * 4] > 128;
		if (dotted && S.layout === "phyllotaxis") {
			const GOLDEN = Math.PI * (3 - Math.sqrt(5)); // 137.508° in radians
			const w = o.measureText(HERO.text).width, cx = w * S.centre[0], cy = fontSize * S.centre[1];
			const R = Math.hypot(Math.max(cx, w - cx), Math.max(cy, fontSize * 1.2 - cy)) + S.spacing; // reaches every corner of the word
			const N = Math.ceil((R / S.spacing) ** 2);
			for (let i = 0; i < N; i++) {
				const r = S.spacing * Math.sqrt(i + 0.5), a = i * GOLDEN;
				const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
				if (inside(x, y)) xs.push(x), ys.push(y);
			}
		} else for (let y = 0; y < H; y += HERO.dot)
			for (let x = 0; x < W; x += HERO.dot) {
				if (data[(x + y * W) * 4] <= 128) continue;
				if (!dotted) {
					xs.push(x), ys.push(y);
					continue;
				}
				// soft patches: two slow waves crossed, -1..1
				const k = (Math.PI * 2) / S.clumpSize;
				const patch = 0.5 * (Math.sin(x * k * 0.9 + y * k * 0.35) + Math.cos(y * k * 0.8 - x * k * 0.3));
				if (Math.random() > S.base + S.clump * patch) continue;
				xs.push(x + (Math.random() * 2 - 1) * S.jitter), ys.push(y + (Math.random() * 2 - 1) * S.jitter);
			}
		n = xs.length;
		hx = Float32Array.from(xs);
		hy = Float32Array.from(ys);
		px = Float32Array.from(xs);
		py = Float32Array.from(ys);
		zd = new Float32Array(n);
		const hw = o.measureText(HERO.text).width / 2, hh = fontSize * 0.6;
		for (let i = 0; i < n; i++)
			zd[i] = SPACE.shape === "dome"
				? Math.min(1, ((hx[i] - bcx) / hw) ** 2 + ((hy[i] - bcy) / hh) ** 2) - 0.5 // -0.5 at the centre (nearest) .. 0.5 at the rim
				: ((i * 0.6180339887) % 1) - 0.5; // -0.5..0.5, golden-ratio spread
		vx = new Float32Array(n);
		vy = new Float32Array(n);
		for (let i = 0; i < n; i++) {
			const a = Math.random() * Math.PI * 2; // a small random nudge, so the word settles in
			vx[i] = Math.cos(a);
			vy[i] = Math.sin(a);
		}
	}

	function frame() {
		running = false;
		if (!visible || document.hidden) return;
		const { maxSpeed: MS, maxForce: MF, mouseRadius: R, homeLoyalty: HL, mouseFear: FEAR } = HERO;
		const V = still ? 0 : HERO.vibrate * 2; // kick range: -vibrate..+vibrate
		// the breath: 0 (out) → 1 (in) → 0, eased at both ends like a real breath (half a cosine)
		const b = still || !BREATH.seconds ? 0 : 0.5 - 0.5 * Math.cos((performance.now() / 1000 / BREATH.seconds) * Math.PI * 2);
		const k = 1 + BREATH.depth * b; // how far out the homes are this frame
		const s = (HERO.look === "stipple" ? STIPPLE.dot : HERO.dot + 0.5) * (1 + BREATH.swell * b); // solid: +0.5 closes the gaps
		const waving = !still && WAVE.seconds > 0 && (WAVE.amp > 0 || WAVE.swell > 0);
		const wt = (performance.now() / 1000 / WAVE.seconds) * Math.PI * 2, wk = (Math.PI * 2) / WAVE.length;
		let fastest = 0;
		// the turn: ease toward the cursor, plus any auto spin
		const now = performance.now(), dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0;
		lastT = now;
		const fol = still || !SPACE.follow ? 0 : 1;
		ex += (tx * fol - ex) * SPACE.ease;
		ey += (ty * fol - ey) * SPACE.ease;
		if (!still) spun = (spun + SPACE.spin * dt) % 360;
		const turning = Math.abs(tx * fol - ex) + Math.abs(ty * fol - ey) > 0.001 || (!still && SPACE.spin !== 0);
		const rad = Math.PI / 180, yaw = (ex * SPACE.tilt + spun + SHAPE.turnY) * rad, pitch = (-ey * SPACE.tilt * 0.6 + SHAPE.turnX) * rad;
		const kx = Math.tan(SHAPE.skewX * rad), ky = Math.tan(SHAPE.skewY * rad), cr = Math.cos(SHAPE.roll * rad), sr = Math.sin(SHAPE.roll * rad);
		const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp3 = Math.sin(pitch), F = SPACE.perspective;
		const in3d = SPACE.tilt !== 0 || SPACE.spin !== 0 || SPACE.thickness !== 0 || SPACE.waveDepth !== 0 ||
			SHAPE.skewX !== 0 || SHAPE.skewY !== 0 || SHAPE.scaleX !== 1 || SHAPE.scaleY !== 1 || SHAPE.roll !== 0 || SHAPE.turnX !== 0 || SHAPE.turnY !== 0;
		canvas.style.transform = CARD.tilt ? `perspective(${CARD.perspective}px) rotateX(${-ey * CARD.tilt}deg) rotateY(${ex * CARD.tilt}deg)` : "";
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, W, H);
		ctx.translate(ox, oy);
		ctx.fillStyle = HERO.color;
		ctx.beginPath();
		// round dots ("the dots are square, can they be circles", 2026-12-23); "solid" stays square so the word closes up
		const round = HERO.look === "stipple";
		const dotAt = (x: number, y: number, d: number, z = 0) => {
			if (in3d) {
				// turn round the word's centre (yaw, then pitch), then perspective: farther = smaller and nearer the centre
				let X = x - bcx, Y = y - bcy;
				// stretch + skew (minus Y: screen y points down, so positive skewX leans right), then roll
				const Xs = SHAPE.scaleX * (X - kx * Y), Ys = SHAPE.scaleY * (Y - ky * X);
				(X = Xs * cr - Ys * sr), (Y = Xs * sr + Ys * cr);
				const X1 = X * cyw - z * syw, Z1 = X * syw + z * cyw;
				const Y2 = Y * cp - Z1 * sp3, Z2 = Y * sp3 + Z1 * cp;
				const p = F / Math.max(1, F + Z2);
				(x = bcx + X1 * p), (y = bcy + Y2 * p), (d *= p);
			}
			if (!round) return ctx.rect(x - d / 2, y - d / 2, d, d);
			ctx.moveTo(x + d / 2, y);
			ctx.arc(x, y, d / 2, 0, Math.PI * 2);
		};
		for (let i = 0; i < n; i++) {
			let x = px[i], y = py[i], u = vx[i], v = vy[i];
			// arrive: full speed toward home, slowing down inside 100px
			let dx = bcx + (hx[i] - bcx) * k - x, dy = bcy + (hy[i] - bcy) * k - y; // home, breathed
			let d = Math.hypot(dx, dy);
			let sp = d < 100 ? (d / 100) * MS : MS;
			let sx = d ? (dx / d) * sp - u : -u, sy = d ? (dy / d) * sp - v : -v;
			let m = Math.hypot(sx, sy);
			if (m > MF) (sx *= MF / m), (sy *= MF / m);
			let ax = sx * HL, ay = sy * HL;
			// flee: only inside the cursor's radius
			dx = mx - x;
			dy = my - y;
			if (dx * dx + dy * dy < R * R) {
				d = Math.hypot(dx, dy) || 1;
				sx = (-dx / d) * MS - u;
				sy = (-dy / d) * MS - v;
				m = Math.hypot(sx, sy);
				if (m > MF) (sx *= MF / m), (sy *= MF / m);
				ax += sx * FEAR;
				ay += sy * FEAR;
			}
			if (V) (ax += (Math.random() - 0.5) * V), (ay += (Math.random() - 0.5) * V); // thermal jiggle
			u += ax;
			v += ay;
			m = Math.hypot(u, v);
			if (m > MS) (u *= MS / m), (v *= MS / m), (m = MS);
			if (m > fastest) fastest = m;
			px[i] = x += u;
			py[i] = y += v;
			vx[i] = u;
			vy[i] = v;
			if (waving) {
				// where this dot is in the wave: by its x (travel) or its distance from the centre (ripple)
				const along = WAVE.ripple >= 0.5 ? Math.hypot(hx[i] - bcx, hy[i] - bcy) : hx[i];
				const w = Math.sin(along * wk - wt);
				const ws = s * (1 + WAVE.swell * (0.5 + 0.5 * w));
				const wd = SPACE.waveDepth;
				dotAt(x, y - WAVE.amp * w * (1 - wd), ws, zd[i] * SPACE.thickness - WAVE.amp * 4 * w * wd); // in depth: ×4 so it reads
			} else dotAt(x, y, s, zd[i] * SPACE.thickness);
		}
		ctx.fill();
		if (V || b || waving || turning || fastest > HERO.rest) wake(); // everyone home and still: sleep until the cursor moves
	}

	function wake() {
		if (running || !ready || !visible || document.hidden) return;
		running = true;
		requestAnimationFrame(frame);
	}

	addEventListener("pointermove", (e) => {
		const r = host.getBoundingClientRect(); // the host, not the canvas: the canvas is tilted
		tx = (e.clientX / innerWidth) * 2 - 1;
		ty = (e.clientY / innerHeight) * 2 - 1;
		mx = e.clientX - r.left - ox;
		my = e.clientY - r.top - oy;
		wake();
	}, { passive: true });
	document.documentElement.addEventListener("pointerleave", () => ((mx = my = -1e5), (tx = ty = 0), wake()));
	document.addEventListener("visibilitychange", wake);
	new IntersectionObserver(([e]) => ((visible = e.isIntersecting), wake())).observe(host);
	let lastW = -1, lastH = -1;
	new ResizeObserver(() => {
		if (host.clientWidth === lastW && host.clientHeight === lastH) return;
		lastW = host.clientWidth;
		lastH = host.clientHeight;
		ready = false;
		layout();
	}).observe(host);
	// for the localhost sliders: spacing and layout need the dots placed again
	return { rebuild: () => ((ready = false), layout()) };
}
