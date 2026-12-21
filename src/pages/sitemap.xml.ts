// sitemap.xml: every public page, so search engines find them all. Built from src/content/site-pages.ts.
import type { APIRoute } from "astro";
import { PAGES } from "../content/site-pages";

export const GET: APIRoute = ({ site }) => {
	const today = new Date().toISOString().slice(0, 10);
	const urls = PAGES.map((p) => `\t<url><loc>${new URL(p.path, site).href}</loc><lastmod>${today}</lastmod></url>`).join("\n");
	return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
		headers: { "Content-Type": "application/xml; charset=utf-8" },
	});
};
