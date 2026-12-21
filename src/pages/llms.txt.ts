// llms.txt (llmstxt.org): a short Markdown guide to the site for AI tools. llms-full.txt (every page's text) is
// written after the build by scripts/llms-full.cjs, from the pages listed here.
import type { APIRoute } from "astro";
import { PAGES, SITE_NAME, SITE_SUMMARY } from "../content/site-pages";
import { LAB_URL } from "../content/lab";

export const GET: APIRoute = ({ site }) => {
	const link = (p: (typeof PAGES)[number]) => `- [${p.title}](${new URL(p.path, site).href}): ${p.about}`;
	const group = (g: string) => PAGES.filter((p) => p.group === g).map(link).join("\n");
	const text = `# ${SITE_NAME}

> ${SITE_SUMMARY}

Portfolio of Piyush Bhayekar. The full text of every page below is in [llms-full.txt](${new URL("/llms-full.txt", site).href}).

## Main
${group("Main")}

## Work
${group("Work")}

## Research
${group("Research")}

## Optional
- [Lab](${LAB_URL}): creative-coding experiments (shaders, TouchDesigner, computer vision, generative drawing).
- [GitHub](https://github.com/Cygnusx-09): code.
- [Are.na](https://www.are.na/piyush-bhayekar-n4fdcbjxue0/channels): reference boards.
`;
	return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
