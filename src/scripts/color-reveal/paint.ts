// The paint of Color Reveal: one quad per letter on one canvas, each laid over the last with a multiply blend.
// Shader from watercolor-voice/src/letter-paint.tsx; here every block has its own scale, as the text sizes are mixed.
import { TEXTURES, type Mark } from "./letters";
import type { Look } from "./look";

const VERT = `
attribute vec2 aCorner;
attribute vec4 aBox;    // centre, half size, px
attribute vec3 aColor;
attribute vec4 aMark;   // texture, seed, ink, wet
attribute vec4 aMove;   // px the centre is off its place; blur px on the right
                        // edge, on the left edge; glow 0-1
attribute float aSoft;  // how far out of focus it is, px
varying float vSoft;
uniform vec2 uSize;
attribute float aScale;  // type size of its text: corners, edges and blur shrink with it
varying float vScale;
varying float vMargin;  // room round each block for its ragged edge, px
varying vec2 vP;
varying vec2 vHalf;
varying vec3 vColor;
varying vec4 vMark;
varying vec4 vMove;
void main() {
  vMove = aMove;
  vScale = aScale;
  vMargin = 6.0 + 16.0 * aScale;
  vSoft = aSoft;
  vHalf = aBox.zw;
  vP = aCorner * (aBox.zw + vMargin + vec2(max(aMove.y, aMove.z), 0.0));
  vColor = aColor;
  vMark = aMark;
  vec2 p = (aBox.xy + vP) / uSize * 2.0 - 1.0;
  gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform float uTime;
uniform vec4  uLook;   // corner px, edge px, texture 0-, grain 0-
varying vec2 vP;
varying vec2 vHalf;
varying vec3 vColor;
varying vec4 vMark;
varying vec4 vMove;
varying float vSoft;
varying float vScale;
varying float vMargin;
uniform float uSoft;   // blur every edge always has, px

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}

// Distance to the nearest grain of salt.
float salt(vec2 p) {
  vec2 c = floor(p), f = fract(p);
  float best = 9.0;
  for (int y = -1; y <= 1; y++)
    for (int x = -1; x <= 1; x++) {
      vec2 o = vec2(float(x), float(y));
      vec2 at = o + 0.15 + 0.7 * vec2(hash(c + o), hash(c + o + 41.0));
      best = min(best, length(f - at));
    }
  return best;
}

void main() {
  float tex = floor(vMark.x + 0.5);
  float seed = vMark.y;
  float wet = vMark.w;
  // Each block is cut from its own bit of paper, which stays still while the
  // block is brushed in or wiped away.
  vec2 q = vP + vec2(vMove.x, 0.0) + seed * 37.0;
  vec2 uv = vP / vHalf;            // -1 to 1 across the block, y down
  float n = fbm(q * 0.05 + uTime * 0.04);
  float fine = fbm(q * 0.16 + 9.0);
  float grain = noise(q * 1.1);

  // A rectangle with barely rounded corners and a wandering edge.
  // Slivers narrower than two corners get fully round ends instead.
  float corner = min(uLook.x * vScale, min(vHalf.x, vHalf.y));
  // A moving edge is blurred along its direction of travel only: the block is
  // stretched past that edge and faded out across it.
  float right = vMove.y, left = vMove.z;
  vec2 b = abs(vP - vec2((right - left) * 0.5, 0.0))
         - vHalf - vec2((right + left) * 0.5, 0.0) + corner;
  float sd = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - corner;
  sd += (mix(fine, n, 0.35) - 0.45) * uLook.y * vScale;
  // The edge's own blur and the one it leaves with add up as two blurs do.
  // Slivers get less of it, or there would be no solid middle left.
  float rest = min(uSoft * vScale, 0.7 * min(vHalf.x, vHalf.y));
  float blur = length(vec2(vSoft, rest));
  float inside = 1.0 - smoothstep(-1.4 - blur, 0.9 + blur, sd);
  float fadeR = 1.0 - smoothstep(vHalf.x - right, vHalf.x + right + 0.01, vP.x);
  float fadeL = 1.0 - smoothstep(vHalf.x - left, vHalf.x + left + 0.01, -vP.x);
  // As the blur runs out it lets go of the glow gradually, so the glow on that
  // side grows in rather than popping on.
  float streak = mix(1.0, fadeR, smoothstep(0.0, vMargin * 0.6, right))
               * mix(1.0, fadeL, smoothstep(0.0, vMargin * 0.3, left));
  // A streak shorter than the edge's own blur would cut that blur off square.
  inside *= mix(1.0, fadeR, smoothstep(0.0, rest + 0.01, right))
          * mix(1.0, fadeL, smoothstep(0.0, rest + 0.01, left));
  float rim = exp(-pow((sd + 1.8) / 1.5, 2.0)) * (1.0 - smoothstep(0.0, 4.0, rest)); // no dried line on a soft edge

  float d;
  if (tex < 0.5) {
    // wash: graded, pigment sinking to the foot of the block
    d = 0.38 + 0.72 * smoothstep(-1.1, 1.1, uv.y + (n - 0.45) * 2.0) + 0.2 * rim;
  } else if (tex < 1.5) {
    // flat: dense, with a hard dried rim
    d = 0.8 + 0.5 * (n - 0.45) + 0.6 * rim;
  } else if (tex < 2.5) {
    // dry: bristle streaks dragged across, paper showing through
    float bristle = noise(vec2(q.x * 0.05, q.y * 0.62));
    d = 0.12 + 1.0 * smoothstep(0.36, 0.6, bristle * 0.72 + grain * 0.3);
  } else if (tex < 3.5) {
    // ripple: stripes that run and sway
    float s = 0.5 + 0.5 * sin(q.x * 0.95 + 1.6 * sin(q.y * 0.11 + uTime * 0.5) + n * 3.0);
    d = 0.34 + 0.8 * s * s + 0.2 * rim;
  } else if (tex < 4.5) {
    // salt: pale stars where each grain drank the water
    float star = 1.0 - smoothstep(0.08, 0.4, salt(q * 0.16) + (fine - 0.45) * 0.35);
    d = 0.95 - 0.8 * star + 0.3 * rim;
  } else {
    // ink: dry and grainy
    d = 0.45 + 0.85 * grain;
  }

  // Texture: from flat colour, through as painted, to exaggerated.
  d = max(mix(0.85, d, uLook.z), 0.0);
  d *= inside * max(1.0 + 0.44 * (grain - 0.5) * uLook.w, 0.0) * vMark.z * (1.0 + 0.45 * wet);
  // A faint halo where water carried pigment just past the edge.
  d += (1.0 - smoothstep(-1.0, 5.0, sd)) * 0.07 * (1.0 + wet) * vMark.z * streak;
  // The glow: the block's own colour, thinning out to nothing.
  float glow = 1.0 - smoothstep(-2.0, vMargin - 1.0, sd);
  d += glow * glow * 0.17 * vMove.w * vMark.z * streak;

  gl_FragColor = vec4(exp(log(vColor) * d), 1.0);
}
`;

export type Block = Mark & { x: number; y: number; h: number; scale: number; seed: number; rgb: number[] };
// the part of a block that is painted now, x0 to x1
export type Pose = { x0: number; x1: number; wet: number; ink: number; right: number; left: number; glow: number; soft: number };

const CORNERS = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1];
const ATTRS = [["aCorner", 2], ["aBox", 4], ["aColor", 3], ["aMark", 4], ["aMove", 4], ["aSoft", 1], ["aScale", 1]] as const;
const STRIDE = ATTRS.reduce((n, [, size]) => n + size, 0);

export function createPaint(canvas: HTMLCanvasElement, look: Look) {
	const gl = canvas.getContext("webgl", {
		alpha: false,
		antialias: false,
		preserveDrawingBuffer: true, // the nav's glass reads this canvas back; without this it reads black
	});
	if (!gl) return;
	const program = gl.createProgram()!;
	for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
		const sh = gl.createShader(type)!;
		gl.shaderSource(sh, src);
		gl.compileShader(sh);
		if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return void console.error(gl.getShaderInfoLog(sh));
		gl.attachShader(program, sh);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return void console.error(gl.getProgramInfoLog(program));
	gl.useProgram(program);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	let offset = 0;
	for (const [name, size] of ATTRS) {
		const loc = gl.getAttribLocation(program, name);
		gl.enableVertexAttribArray(loc);
		gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
		offset += size;
	}
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.DST_COLOR, gl.ZERO); // light through every layer
	gl.clearColor(1, 1, 1, 1); // the canvas is multiplied over the page, so white = nothing
	const at = (n: string) => gl.getUniformLocation(program, n);
	const uTime = at("uTime");
	const uSize = at("uSize");
	gl.uniform4f(at("uLook"), look.corner, look.edge, look.texture / 100, look.grain / 100);
	gl.uniform1f(at("uSoft"), look.soft);

	return {
		size(w: number, h: number) {
			const dpr = Math.min(devicePixelRatio || 1, 2);
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(uSize, w, h);
			gl.clear(gl.COLOR_BUFFER_BIT); // a resized canvas is black until something is drawn
		},
		draw(time: number, items: { block: Block; pose: Pose }[]) {
			const data = new Float32Array(items.length * 6 * STRIDE);
			let o = 0;
			for (const { block: b, pose: p } of items) {
				const x = (p.x0 + p.x1) / 2;
				for (let c = 0; c < 12; c += 2) {
					data.set([CORNERS[c], CORNERS[c + 1], x, b.y, (p.x1 - p.x0) / 2, b.h / 2, ...b.rgb, TEXTURES[b.texture], b.seed, b.ink * p.ink, p.wet, x - b.x, p.right, p.left, p.glow, p.soft, b.scale], o);
					o += STRIDE;
				}
			}
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.uniform1f(uTime, time);
			if (!o) return;
			gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
			gl.drawArrays(gl.TRIANGLES, 0, o / STRIDE);
		},
		lost: () => gl.isContextLost(),
	};
}
