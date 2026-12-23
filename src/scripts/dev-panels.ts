// On/off switches for the localhost tuning panels: nav glass "Sliders" (glass-panel.ts), "Hero edge" (reel-panel.ts),
// "Intro + scroll" on /morii (morii-panel.ts). The panels are never in the built site either way.
// Each panel has its own switch. All hidden 2026-12-19; nav glass back on, then off again, 2026-12-20 (Piyush).
// Plain constants (not a lookup), so the build can drop the panel code entirely.
export const GLASS_PANEL = import.meta.env.DEV && false; // nav glass "Sliders" (on 2026-12-23 for /lab's dark bar + pill, hidden again after his final numbers)
export const REEL_PANEL = import.meta.env.DEV && false; // "Hero edge"
export const HERO_PANEL = import.meta.env.DEV && false; // /lab "Lab." dots sliders (hidden after his final numbers, 2026-12-23)
export const MORII_PANEL = import.meta.env.DEV && false; // /morii "Intro + scroll"
