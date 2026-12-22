// One icon set, drawn twice. Light uses thin outlines (Synapse reference), dark uses solid shapes (Walbox reference).
// Both sit on a 24-unit grid and take the colour of the text around them.
const LINE = {
	all: `<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>`,
	fee: `<path d="M18.5 5.5l-13 13"/><circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="17" r="2.6"/>`,
	fx: `<path d="M4 8.5h15l-3.8-3.8M20 15.5H5l3.8 3.8"/>`,
	refund: `<path d="M8.5 13.5L4 9l4.5-4.5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>`,
	dup: `<rect x="9" y="9" width="11.5" height="11.5" rx="2.2"/><path d="M5.5 15H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v.5"/>`,
	part: `<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12h8.5"/>`,
	none: `<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.7a2.6 2.6 0 0 1 5.1.8c0 1.7-2.6 2.2-2.6 3.3M12 16.6v.01"/>`,
	cleared: `<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.5 2.5 5-5.3"/>`,
	ledger: `<path d="M6.5 3.5h11A1.5 1.5 0 0 1 19 5v15.5H7A2 2 0 0 1 5 18.5V5a1.5 1.5 0 0 1 1.5-1.5zM5 18.5a2 2 0 0 1 2-2h12M9 8h6"/>`,
	gateway: `<rect x="2.8" y="5" width="18.4" height="14" rx="2.2"/><path d="M2.8 10h18.4M6.5 15h3"/>`,
	bank: `<path d="M3.5 9.5L12 4l8.5 5.5zM6 10v7M10 10v7M14 10v7M18 10v7M3.5 20h17"/>`,
	clock: `<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2V12l3.2 2"/>`,
	check: `<path d="M5 12.5l4.5 4.5L19 7.5"/>`,
	x: `<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>`,
	pen: `<path d="M4 20l.9-4L16 4.9a1.6 1.6 0 0 1 2.3 0l.8.8a1.6 1.6 0 0 1 0 2.3L8 19.1z"/>`,
	undo: `<path d="M8.5 13.5L4 9l4.5-4.5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>`,
};
const thick = (d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
// a solid shape with lines cut out of it
const cut = (id, shape, lines) => `<mask id="m-${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><g fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${lines}</g></mask><g mask="url(#m-${id})">${shape}</g>`;
const disc = `<circle cx="12" cy="12" r="9.5"/>`;
const SOLID = {
	all: `<rect x="3" y="3" width="8" height="8" rx="2.2"/><rect x="13" y="3" width="8" height="8" rx="2.2"/><rect x="3" y="13" width="8" height="8" rx="2.2"/><rect x="13" y="13" width="8" height="8" rx="2.2"/>`,
	fee: `<path fill-rule="evenodd" d="M4.5 3h7.2a2 2 0 0 1 1.4.6l7.5 7.5a2 2 0 0 1 0 2.8l-6.7 6.7a2 2 0 0 1-2.8 0l-7.5-7.5a2 2 0 0 1-.6-1.4V4.5A1.5 1.5 0 0 1 4.5 3zM8 6.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z"/>`,
	fx: thick("M4 8.5h15l-3.8-3.8M20 15.5H5l3.8 3.8"),
	refund: thick("M8.5 13.5L4 9l4.5-4.5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"),
	dup: `<rect x="8.5" y="8.5" width="12.5" height="12.5" rx="2.8"/><path d="M5.5 3H13a2.5 2.5 0 0 1 2.5 2.5V6.5H9A2.5 2.5 0 0 0 6.5 9v6.5h-1A2.5 2.5 0 0 1 3 13V5.5A2.5 2.5 0 0 1 5.5 3z"/>`,
	part: `<path d="M10.5 4a8.8 8.8 0 1 0 9.5 9.5h-8a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M13.5 2.5a8.8 8.8 0 0 1 8 8h-8z"/>`,
	none: cut("none", disc, `<path d="M9.5 9.7a2.6 2.6 0 0 1 5.1.8c0 1.7-2.6 2.2-2.6 3.3M12 17v.01"/>`),
	cleared: cut("cleared", disc, `<path d="M8 12.3l2.7 2.7 5.3-5.6"/>`),
	ledger: cut("ledger", `<path d="M7 2.5h10.5A1.5 1.5 0 0 1 19 4v17.5H7.5A2.5 2.5 0 0 1 5 19V4.5a2 2 0 0 1 2-2z"/>`, `<path d="M9 7.5h6M6 17h14"/>`),
	gateway: cut("gateway", `<rect x="2.5" y="4.5" width="19" height="15" rx="2.6"/>`, `<path d="M1 10h22M6.5 15h3"/>`),
	bank: `<path d="M12 2.5l9.5 6.3V10.5h-19V8.8zM4.5 12h3v5.5h-3zM10.5 12h3v5.5h-3zM16.5 12h3v5.5h-3zM2.5 19h19v2.5h-19z"/>`,
	clock: cut("clock", disc, `<path d="M12 7v5l3.2 2"/>`),
	check: thick("M5 12.5l4.5 4.5L19 7.5"),
	x: thick("M6.5 6.5l11 11M17.5 6.5l-11 11"),
	pen: `<path d="M4 20.5l1-5L15.5 5l3.8 3.8L9 19.5zM16.8 3.7l1-1a1.8 1.8 0 0 1 2.5 0l1.2 1.2a1.8 1.8 0 0 1 0 2.5l-1 1z"/>`,
	undo: thick("M8.5 13.5L4 9l4.5-4.5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"),
};

const dark = document.documentElement.dataset.theme === "dark";
const paint = dark ? `fill="currentColor"` : `fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"`;
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(dark ? SOLID : LINE).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24"><g ${paint}>${v}</g></symbol>`).join("")}</svg>`);
export const icon = (name) => `<svg class="ico" aria-hidden="true"><use href="#i-${name}"/></svg>`;
