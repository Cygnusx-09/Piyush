// robots.txt: everyone (search engines and AI crawlers) may read the site, except the working pages.
import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) =>
	new Response(
		["User-agent: *", "Allow: /", "Disallow: /canvas", "Disallow: /canvas-parts/", "Disallow: /desk/", "Disallow: /diagram-review", "Disallow: /research-map", "", `Sitemap: ${new URL("/sitemap.xml", site).href}`, ""].join("\n"),
		{ headers: { "Content-Type": "text/plain; charset=utf-8" } },
	);
