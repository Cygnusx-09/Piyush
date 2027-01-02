// Lab experiments for the Home teaser strip (LabStrip). Copy + media from the Lab site (piyush-lab.vercel.app,
// projects.js + index.html, 2026-12-21). Stills: one frame per experiment, made with ffmpeg, in src/assets/lab/.
// Videos (public/lab/m/ since 2026-12-23) only load for the card you hover. Add more: a still in src/assets/lab/ + a row here.
// E-120 on: his own screen recordings, not on the Lab site yet, so their videos are served from this site (public/lab/,
// ffmpeg: 1280 wide, H.264 CRF 27, no sound, no metadata).
import type { ImageMetadata } from "astro";
import e101 from "../assets/lab/e-101.webp";
import e102 from "../assets/lab/e-102.webp";
import e103 from "../assets/lab/e-103.webp";
import e104 from "../assets/lab/e-104.webp";
import e105 from "../assets/lab/e-105.webp";
import e106 from "../assets/lab/e-106.webp";
import e107 from "../assets/lab/e-107.webp";
import e108 from "../assets/lab/e-108.webp";
import e109 from "../assets/lab/e-109.webp";
import e110 from "../assets/lab/e-110.webp";
import e111 from "../assets/lab/e-111.webp";
import e112 from "../assets/lab/e-112.webp";
import e113 from "../assets/lab/e-113.webp";
import e114 from "../assets/lab/e-114.webp";
import e115 from "../assets/lab/e-115.webp";
import e116 from "../assets/lab/e-116.webp";
import e117 from "../assets/lab/e-117.webp";
import e118 from "../assets/lab/e-118.webp";
import e119 from "../assets/lab/e-119.webp";
import e120 from "../assets/lab/e-120.webp";
import e121 from "../assets/lab/e-121.webp";
import e122 from "../assets/lab/e-122-full.webp"; // the full screen; e-122.webp = the cropped still
import e123 from "../assets/lab/e-123.webp";
import e124 from "../assets/lab/e-124.webp";
import e125 from "../assets/lab/e-125.webp";
import e126 from "../assets/lab/e-126.webp";
import e127 from "../assets/lab/e-127.webp";
import e128 from "../assets/lab/e-128.webp";
import e129 from "../assets/lab/e-129.webp";

import { LAB_MEDIA } from "./lab-dossier";

// Where the Lab lives. "/lab" = the page on this site (ported 2026-12-23, src/pages/lab.astro, media in public/lab/m/).
// One-line switch back to the separate Lab site: LAB_LOCAL = false (its links then open in a new tab, as before).
const LAB_LOCAL = true;
const LAB_SITE = "https://piyush-lab.vercel.app/";
export const LAB_URL = LAB_LOCAL ? "/lab" : LAB_SITE;
/** true while the Lab is the other site: links to it open in a new tab */
export const LAB_EXTERNAL = !LAB_LOCAL;
const media = (file: string) => (LAB_LOCAL ? LAB_MEDIA[file] : LAB_SITE + "assets_optimized/" + encodeURIComponent(file));

export interface Experiment {
	id: string;
	title: string;
	tools: string;
	still: ImageMetadata;
	/** played on hover; none for still-only work */
	video?: string;
	/** more frames: the card cross-fades through still + these on its own (LabStrip, CYCLE_EVERY) */
	more?: ImageMetadata[];
}

export const experiments: Experiment[] = [
	{ id: "E-101", title: "Poster Design", tools: "TouchDesigner", still: e101, video: media("Syn Video Port 3_opt.mp4") },
	{ id: "E-121", title: "Homepage that grows flowers under the cursor", tools: "", still: e121, video: "/lab/e-121.mp4" },
	// Glow Bars (2026-12-23): the take with the camera off, so no face/room ("without me in the background"):
	// W:\Portfolio\color block\glow-bars.mp4, still = 0:46. Silent like every card. The camera take is saved in
	// ../versions/lab-e-123-with-camera-2026-12-23/.
	{ id: "E-123", title: "Glowing bars you play with your fingers", tools: "p5.js · MediaPipe · Tone.js", still: e123, video: "/lab/e-123.mp4" },
	// the newest, right after the first three (his call, 2026-12-21)
	// Himachal snow map (2026-12-31), ../himachal-avalanche: his demo of the page (three places opened), full frame (his call), with
	// its sound (plays on hover after the first click, like E-126); still = 5.9 s. Title: his (2026-12-31); tools are a draft. Write-up in lab-dossier.ts.
	{ id: "E-129", title: "Himachal snow hit areas: data-driven UI", tools: "Three.js · Web Audio", still: e129, video: "/lab/e-129.mp4" },
	// Drone fleet (2026-12-30), GP project/hmi: 26 s flown with the keyboard only, recorded frame by frame from the page itself,
	// silent; still = 7 s. Title and tools are drafts. Write-up in lab-dossier.ts.
	{ id: "E-128", title: "Drone fleet control", tools: "WebGL · GLSL · Canvas", still: e128, video: "/lab/e-128.mp4" },
	// Cold plate (2026-12-30), GP project/cold-plate: recorded frame by frame from the page itself (head scan, heart, brain,
	// lungs, eyes), silent, no camera. Title and tools are drafts. Write-up in lab-dossier.ts.
	{ id: "E-127", title: "Body vital scanner", tools: "WebGL · GLSL · MediaPipe", still: e127, video: "/lab/e-127.mp4" },
	// screenshot (2026-08-19 085444, the arms-out frame), cropped to the thermal window: no code, paths or browser bar.
	// One card for the experiment (his call, 2026-12-21). Tools read off the screen (torch, yolo11n-pose, RVM, CUDA)
	{ id: "E-122", title: "Thermal body tracking with webcam", tools: "Python · PyTorch · YOLO", still: e122, video: "/lab/e-122.mp4" }, // video since 2026-12-25 (recording 2026-06-24 171304: 0-14.8 s + 39.5-60.4 s, the parts where the camera turns to another person are cut out, no sound; full screen with code and sliders, his call; the terminal lines with the user name and folder are painted over). Before: two stills taking turns, more: [e-122-b.webp]
	// two screen recordings (2026-12-25). E-124 = 2026-05-26 215455, title = the line on its screen. E-125 = 2026-06-07 155556:
	// its two blooms only (4.4-16.6 s and 66.2-76.2 s, joined on black), full frame with its sliders (his call); the downloader name in the song's file name is painted over.
	// Titles are drafts; no tools line until he names them.
	{ id: "E-124", title: "Are we under constant surveillance?", tools: "", still: e124, video: "/lab/e-124.mp4" },
	{ id: "E-125", title: "Lines that bloom with music", tools: "", still: e125, video: "/lab/e-125.mp4" },
	// recording 2026-06-11 161932, cropped to the plate, with its sound (plays on hover after the first click, like the older cards)
	{ id: "E-126", title: "Audio-reactive Chladni plate", tools: "", still: e126, video: "/lab/e-126.mp4" },
	// E-103: moved here from third place by two swaps, with E-123 then E-122 (Piyush, 2026-12-30)
	{ id: "E-103", title: "TouchDesigner Instancing", tools: "TouchDesigner", still: e103, video: media("Flower Port Video(1)_opt.mp4") },
	// titles: his "keep the drafts" (2026-12-21); no tools line
	{ id: "E-120", title: "Hatched lettering brush", tools: "", still: e120, video: "/lab/e-120.mp4" },
	// E-102 and E-121 swapped places (Piyush, 2026-12-30)
	{ id: "E-102", title: "Store Design Concept", tools: "Blender", still: e102 },
	{ id: "E-104", title: "Exploration of line and dot with movement mapped to mouse", tools: "Antigravity IDE", still: e104, video: media("screenrecordmp41-ezgif.com-gif-to-webp-converter.mp4") },
	{ id: "E-105", title: "Cursor Brush Trail", tools: "p5.js", still: e105, video: media("P5brush1-ezgif.com-video-to-gif-converter.mp4") },
	{ id: "E-106", title: "Generative Flowers", tools: "p5.js · p5.brush", still: e106, video: media("P5flower-ezgif.com-video-to-gif-converter.mp4") },
	{ id: "E-107", title: "First website coded in HTML, CSS & JavaScript for a class project", tools: "HTML · CSS · JavaScript", still: e107, video: media("Coolweb1-ezgif.com-video-to-gif-converter.mp4") },
	{ id: "E-108", title: "Magazine Design", tools: "Photoshop · InDesign", still: e108, video: media("6-ezgif.com-optimize.mp4") },
	{ id: "E-109", title: "L-System using POPs", tools: "TouchDesigner · GLSL", still: e109, video: media("Organic-ezgif.com-optimize.mp4") },
	{ id: "E-110", title: "ASCII on text", tools: "TouchDesigner · GLSL", still: e110, video: media("Asci11 2_opt.mp4") },
	{ id: "E-111", title: "Donut ASCII", tools: "JavaScript · math studies", still: e111, video: media("Donut Ascii_opt.mp4") },
	{ id: "E-112", title: "Generative Geometric Patterns", tools: "TouchDesigner", still: e112, video: media("GenerativeGeo-ezgif.com-video-to-gif-converter.mp4") },
	{ id: "E-113", title: "Image to Particles", tools: "TouchDesigner", still: e113, video: media("Sagar_Particles_opt.mp4") },
	{ id: "E-114", title: "Data Visualization Tool", tools: "Antigravity IDE", still: e114, video: media("DataVisulaztion-ezgif.com-video-to-gif-converter.mp4") },
	{ id: "E-115", title: "UI Exploration Studies", tools: "Antigravity IDE", still: e115, video: media("Screen Recording 2026-02-21 204141(1)_opt.mp4") },
	{ id: "E-116", title: "A typeface born from sound", tools: "Photoshop · Illustrator", still: e116 },
	{ id: "E-117", title: "Vector Export Tool", tools: "p5.js · Matter.js", still: e117, video: media("Anchor-ezgif.com-optimize.mp4") },
	{ id: "E-118", title: "Vibe coding exploration", tools: "Antigravity IDE", still: e118, video: media("Screen Recording 2026-02-27 141004_opt.mp4") },
	{ id: "E-119", title: "Fungus Movement", tools: "PowerShell · Gemini", still: e119, video: media("Screen Recording 2025-08-02 110654 1(1)_opt.mp4") },
];
