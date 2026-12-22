// @ts-check
import { defineConfig } from 'astro/config';
import canvasNotes from './src/canvas/notes-server.mjs';

// https://astro.build/config
export default defineConfig({
	// the live address (2026-12-22): canonical links, share tags, sitemap and llms.txt are built from it
	site: 'https://piyushbhayekar.vercel.app',
	// pages load in the background when a link is hovered or touched, so the click opens them at once (2026-12-22)
	prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
	// localhost only: lets /canvas save comments to canvas-notes.json
	vite: { plugins: [canvasNotes()] },
});
