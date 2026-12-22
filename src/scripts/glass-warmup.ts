// Builds the liquid glass's shaders in the background before the glass starts (2026-12-22, Piyush: "fix the freeze").
//
// The kit builds its WebGL program in one go on first use (engine.ts createEngine): compile, link, then ask "did it
// link?", and that question waits for the GPU to finish. With this program that took ~2.5 s, and nothing on screen
// moved meanwhile (the GPU process the browser draws with was busy too, so even compositor animations stopped).
//
// Here the same shader texts are built first on a throwaway canvas with KHR_parallel_shader_compile: the browser
// compiles on a worker thread and we only *peek* at COMPLETION_STATUS_KHR once a frame, never asking the blocking
// question until it says done. Chrome keeps linked programs in its program cache, keyed by their source, so when the
// kit then builds the same program it comes out of the cache instead of being compiled again.
//
// Resolves true when the glass can start without locking the page. Without the extension (Firefox, 2026-12-22: a
// 2.6–2.8 s freeze on every load) or WebGL2 it resolves false, and HomeNav keeps the flat nav (Piyush: "use flat nav
// there"). WARMUP = false in HomeNav skips all this and always starts the glass, as before.
import { FRAGMENT, MIX, VERTEX } from "../components/liquid-glass/engine";

const MAX_MS = 8000; // give up waiting after this and let the glass start anyway

export function warmGlass(): Promise<boolean> {
	const canvas = document.createElement("canvas");
	// the same attributes the kit asks for, so the browser treats it like the real thing
	const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
	if (!gl) return Promise.resolve(false);
	const ext = gl.getExtension("KHR_parallel_shader_compile");
	if (!ext) {
		gl.getExtension("WEBGL_lose_context")?.loseContext();
		return Promise.resolve(false);
	}

	const shader = (type: number, src: string) => {
		const s = gl.createShader(type)!;
		gl.shaderSource(s, src);
		gl.compileShader(s);
		return s;
	};
	const vs = shader(gl.VERTEX_SHADER, VERTEX);
	const program = (frag: string, bindA: boolean) => {
		const p = gl.createProgram()!;
		gl.attachShader(p, vs);
		gl.attachShader(p, shader(gl.FRAGMENT_SHADER, frag));
		if (bindA) gl.bindAttribLocation(p, 0, "a"); // as the kit's mixer does
		gl.linkProgram(p);
		return p;
	};
	const programs = [program(FRAGMENT, false), program(MIX, true)];

	const t0 = performance.now();
	return new Promise((done) => {
		const finish = () => {
			gl.getExtension("WEBGL_lose_context")?.loseContext(); // free the throwaway context
			done(true);
		};
		const peek = () => {
			// COMPLETION_STATUS_KHR never blocks: true once the program can be asked about without waiting
			const ready = programs.every((p) => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR));
			if (ready || performance.now() - t0 > MAX_MS) finish();
			else requestAnimationFrame(peek);
		};
		requestAnimationFrame(peek);
	});
}
