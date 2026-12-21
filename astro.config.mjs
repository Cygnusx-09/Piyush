// @ts-check
import { defineConfig } from 'astro/config';
import canvasNotes from './src/canvas/notes-server.mjs';

// https://astro.build/config
export default defineConfig({
	// localhost only: lets /canvas save comments to canvas-notes.json
	vite: { plugins: [canvasNotes()] },
});
