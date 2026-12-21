// The paint, tuned by eye on the Color Reveal page (Piyush's numbers, 2026-12-15).
export const LOOK = {
  hue: 298, // middle of the colour slice, degrees
  spread: 360, // how wide the slice is; 360 is the whole wheel
  saturation: 149, // %, 0 is grey
  value: 15, // lighter or darker
  corner: 12, // corner radius, px
  edge: 4.5, // how far the edges wander, px
  texture: 50, // %, 0 is flat colour
  grain: 285, // %, the paper's tooth
  soft: 9, // edge blur, px: the Soft boxes, Piyush's pick
};

export type Look = typeof LOOK;
