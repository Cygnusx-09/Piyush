// p5 built from only the modules the flower sketch needs. The full "p5" entry
// also ships friendly-errors (fetches translations from jsdelivr), dom, io,
// type and strands — ~2/3 of the bundle, none of it used here.
import p5 from "p5/core";
import accessibility from "p5/accessibility"; // core draw() calls into it
import shape from "p5/shape";
import color from "p5/color";
import events from "p5/events";
import image from "p5/image";
import math from "p5/math";
import utilities from "p5/utilities";
import webgl from "p5/webgl";

for (const mod of [accessibility, shape, color, events, image, math, utilities, webgl]) mod(p5);

export default p5;
