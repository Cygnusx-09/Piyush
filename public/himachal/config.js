// Starting values. The Controls panel on the page changes most of these live;
// "Copy settings" there gives you lines to paste over the matching ones here.
window.CONFIG = {
  CONTROLS: false,    // the Controls button. false = hidden from visitors; add ?controls to the address to see it
  HEIGHT: 8.5,        // how much taller than life the mountains are (1 = true scale)
  TILT: 0,            // resting tilt in degrees. 0 = straight down
  TILT_MAX: 74,
  LINE: 1.15,         // stick thickness, px
  LINE_OUTSIDE: 0.3,  // brightness of land outside Himachal (0-1)
  DIM_LOW: 0.5,       // brightness of the lowest sticks. The highest are always 1
  VIEW_KM: 352,       // width of land shown at rest
  FOCUS_KM: 105,      // width of land shown when a place is opened
  FOLLOW: 0.25,       // how fast the camera catches up, per 1/60 s. Lower = heavier
  // --- the sequence, in seconds ---
  ANIMATE: true,      // false = show everything at once
  FPS: 24,            // ticks a second. 24 = film speed. 12 = drawn "on twos", like cel anime
  STILL: 0.5,         // map alone
  // One character per tick. # = lit, . = dark
  BLINK: "###.##......",  // blink-blink, pause. Like an old warning light
  BLINKS: 1,          // times that repeats before the list starts
  BLINK_ROW: "##..##..##..", // a place's own dot and line, until its row appears
  BLINK_SPEED: 1,     // 2 = blinks twice as fast
  TYPED: true,        // the list types out like an old terminal, non-stop. false = slow, one place at a time
  TYPE_ROW: 0.12,     // seconds to type one row. Measured from the reference clip
  // only when TYPED is false. each place takes its turn: bracket and blinking line, then row, then a pause. Seconds.
  SNAP: 0.15,         // red bracket closes onto the dot
  LINE_BLINK: 0.5,    // line and dot go on blinking this long before the row appears
  APPEAR: 0.25,       // row opens, left to right
  PAUSE: 0.25,        // rest before the next place
  SPEED: 1,           // everything at once. 0.5 = half speed
  END_HOLD: 5,        // the dots go on blinking this long after the list is complete
  LOOP: 10,           // the whole thing starts again every this many seconds. 0 = as soon as END_HOLD is over
  // --- sound ---
  SOUND: true,        // sound on from the start. Browsers hold it back until the first click or key press on the page. false = off until the Sound button is pressed
  MACHINE: true,      // running machine loops with static, after the Evangelion-style clip. false = the first set, clean beeps
  STATIC: 0,          // hiss in the machine set: under the beeps, and all of the typing. 0 = none
  VOLUME: 0.2,        // everything
  PITCH: 1.8,         // of the beeps. 0.5 = an octave lower, 2 = an octave higher
  TONE: 1500,         // Hz. Low = muffled, behind a wall. High = sharp
  BUZZ: 0.35,         // 0 = soft and round, like a flute. 1 = square, like an old computer
  LENGTH: 1.4,        // of the beeps. 0.5 = shorter ticks
  ALARM: 0.45,        // rising whoop (or low growl, in the beep set) with each round of blinks. 0 = off
  ROOM: 0.7,          // echo of a big control room. 0 = dry
  TYPE_PITCH: 1.1,    // of the typing clicks
  TYPING: 0.4,        // loudness of the typing
  HUM: 0.05,          // low screen hum. 0 = none
  // --- height lines, seen when you tilt the map ---
  CONTOUR_M: 700,     // metres of height between lines
  CONTOUR: 0.72,      // brightness of the lines. Every 4th is brighter
  CONTOUR_FROM: 6,    // tilt where the first, lowest lines appear
  CONTOUR_FULL: 38,   // tilt where the highest are drawn
  RIDGE_IN_3D: 0.12,  // brightness of Himachal's ridge sticks once tilted, so the lines read clean
  // --- old anime screen ---
  SCANLINES: 0,       // darkness of the screen lines. 0 = off
  GLOW: 12,           // px of glow around the red and cyan. 0 = off
  LOCK_FROM: 156,     // px size the red bracket starts at before it snaps onto a place
  DOT: 12,            // px size of the red dots
  RED: "#dd4a33",
  CYAN: "#43d3e2"
};
