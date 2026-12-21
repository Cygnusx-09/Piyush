// Copied unchanged from ../../../../watercolor-voice/src/ (Color Reveal). Change it there first.
// The colour scheme. Letters are given their colours in letters.ts from all
// round the wheel; "analogous" squeezes that whole wheel into one narrow slice
// of neighbouring hues. The order survives (lips, back of the mouth, tongue-tip,
// vowels, numbers), and so does each letter's own lightness, which does more of
// the telling-apart now that the hues are close.

import type { Look } from "./look";

export const SCHEME = "analogous" as "analogous" | "mixed"; // mixed = original
const CONTRAST = 1.2; // stretches light and dark apart, to replace lost hue
const MIN_CHROMA = 0.085; // the least colourful a letter can be
const SEAM = 310; // where the wheel is cut open: between the violets and pinks

const toLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const toSrgb = (c: number) =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;

// Worked out in OKLCH, where turning the hue leaves the lightness looking the
// same; in HSL the yellows would jump out and the blues sink.
export function recolor(
  hex: string,
  { hue, spread, saturation, value }: Pick<Look, "hue" | "spread" | "saturation" | "value">,
) {
  const mixed = SCHEME === "mixed";
  const [r, g, b] = [1, 3, 5].map((i) =>
    toLinear(parseInt(hex.slice(i, i + 2), 16) / 255),
  );
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  let L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  // Muted pigments look dirty beside their close neighbours, so they're lifted;
  // ink is left grey.
  const raw = Math.hypot(A, B);
  const C =
    (mixed || raw < 0.03 ? raw : Math.max(raw, MIN_CHROMA)) * (saturation / 100);
  const was = (Math.atan2(B, A) * 180) / Math.PI;
  const along = ((was - SEAM + 720) % 360) / 360; // 0-1 round the cut wheel
  const now =
    ((mixed ? was : hue + (along - 0.5) * spread) * Math.PI) / 180;
  if (!mixed) L = 0.7 + (L - 0.7) * CONTRAST;
  L = Math.min(0.95, Math.max(0.22, L + value / 100));

  const a = C * Math.cos(now);
  const bb = C * Math.sin(now);
  const l2 = (L + 0.3963377774 * a + 0.2158037573 * bb) ** 3;
  const m2 = (L - 0.1055613458 * a - 0.0638541728 * bb) ** 3;
  const s2 = (L - 0.0894841775 * a - 1.291485548 * bb) ** 3;
  return (
    "#" +
    [
      4.0767416621 * l2 - 3.3077115913 * m2 + 0.2309699292 * s2,
      -1.2684380046 * l2 + 2.6097574011 * m2 - 0.3413193965 * s2,
      -0.0041960863 * l2 - 0.7034186147 * m2 + 1.707614701 * s2,
    ]
      // Never fully 0: a pigment that stops all of a channel would paint black.
      .map((c) => Math.min(1, Math.max(0.06, toSrgb(Math.max(0, c)))))
      .map((c) => Math.round(c * 255).toString(16).padStart(2, "0"))
      .join("")
  );
}
