// From ../../../../watercolor-voice/src/letters.ts (Color Reveal), without its line layout.
// What each letter is painted as. Nothing here is arbitrary: the paint follows
// how the mouth makes the sound.
//
//   where in the mouth  → colour   lips pink, tongue-tip green, back of the
//                                  mouth ochre, open vowels blue
//   how the air moves   → texture  see TEXTURES
//   voiced or whispered → pigment  b is a loaded p, z a loaded s
//   how open and how long → width   every block is the same height, so the
//                                   rhythm of a word is all in its widths
//
// English spelling is only a rough guide to sound, so this reads letters, not
// pronunciation.

export const TEXTURES = {
  wash: 0, // vowels: air flows freely → a smooth, graded wash
  flat: 1, // stops (b d k): air is shut off → dense, hard dark rim
  dry: 2, // friction (s f h): air hisses → dry brush, paper showing through
  ripple: 3, // sounds you can hold (m n l r w y) → running stripes
  salt: 4, // numbers: salt dropped on a wet wash
  ink: 5, // punctuation: grainy ink, no pigment
} as const;

export type Texture = keyof typeof TEXTURES;

export const HEIGHT = 72; // every block's height, in px at scale 1

export type Mark = {
  texture: Texture;
  color: string; // what it leaves on white paper
  w: number; // width, in px at scale 1
  ink: number; // how loaded the brush was
};

const m = (texture: Texture, color: string, w: number, ink = 1): Mark => ({
  texture,
  color,
  w,
  ink,
});

const MARKS: Record<string, Mark> = {
  // open mouth: the wider it opens, the wider the block
  a: m("wash", "#5fa8d3", 48),
  o: m("wash", "#4b7fc4", 42),
  e: m("wash", "#86cbd6", 34),
  u: m("wash", "#7b7fc9", 28),
  i: m("wash", "#a9d3ee", 16),
  // lips
  b: m("flat", "#cf5b86", 14, 1.15),
  p: m("flat", "#eb9ab5", 11, 0.85),
  m: m("ripple", "#a8528c", 40),
  f: m("dry", "#ef9a9f", 22, 0.9),
  v: m("dry", "#d9607a", 25, 1.15),
  w: m("ripple", "#d183b8", 34),
  // tip of the tongue
  d: m("flat", "#5c9a52", 14, 1.15),
  t: m("flat", "#97c283", 10, 0.85),
  n: m("ripple", "#a3c9a0", 30),
  s: m("dry", "#b3c862", 26, 0.9),
  z: m("dry", "#8f9f3e", 30, 1.15),
  l: m("ripple", "#62b795", 16),
  r: m("ripple", "#468a74", 22),
  // back of the mouth
  g: m("flat", "#c0623a", 17, 1.15),
  k: m("flat", "#e59560", 13, 0.85),
  c: m("flat", "#eab06a", 15, 0.85),
  q: m("flat", "#cf7d38", 20, 0.95),
  x: m("dry", "#ac5a48", 24),
  h: m("dry", "#f0bf86", 20, 0.8),
  j: m("dry", "#d6922f", 18, 1.15),
  y: m("ripple", "#e6c24e", 24),
};

const DIGITS = [
  "#b9a5d6", "#a58fcb", "#c79bd0", "#9a83b8", "#b787b5",
  "#8f7fc0", "#cfa9c9", "#a274a8", "#8a89b8", "#b394a8",
];

// Punctuation is a silence, as wide as the pause it asks for.
const INK = "#5b5a66";
const PAUSES: Record<string, Mark> = {
  "'": m("ink", INK, 5),
  '"': m("ink", INK, 7),
  ",": m("ink", INK, 6),
  ";": m("ink", INK, 8),
  ":": m("ink", INK, 9),
  ".": m("ink", INK, 11),
  "!": m("ink", INK, 13),
  "?": m("ink", INK, 18),
  "-": m("ink", INK, 15),
};

export function markFor(raw: string): Mark {
  // é is painted as e; a capital is the same sound, said louder.
  const base = raw.normalize("NFD")[0];
  const ch = base.toLowerCase();
  const loud = base !== ch ? 1.35 : 1;
  const known = MARKS[ch] ?? PAUSES[ch];
  if (known) return { ...known, w: known.w * loud };
  if (/[0-9]/.test(ch)) {
    const n = Number(ch);
    return m("salt", DIGITS[n], 10 + n * 3);
  }
  // Letters from other scripts get a steady colour of their own.
  if (/\p{L}/u.test(ch)) {
    const c = ch.codePointAt(0)!;
    const pool = Object.values(MARKS);
    const a = pool[(c * 7) % pool.length];
    const b = pool[(c * 13 + 5) % pool.length];
    return { ...a, color: b.color };
  }
  return m("ink", INK, 10);
}
