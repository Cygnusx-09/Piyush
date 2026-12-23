import { TOTAL, FEE_PCT, ROUTES, TYPES, RATES, cases, routeOf, typeOf, diff, pct } from "./data.js";
import { mountGlobe } from "./globe.js";
import { icon } from "./icons.js";
import { T, NAMES, LIMITS, setTiming, resetTimings, onTimings, still, lineUp, noteRows, moveRows, noteDots, drainDots, refillDots, bump, arrive, timeline } from "./motion.js";

/* ---------- switches ---------- */
const TUNE = location.port === "4322"; // the "Tune" button and panel: only on this project's own localhost, never in the portfolio
const EMBED = new URLSearchParams(location.search).has("embed"); // inside the case study: wait until it is scrolled into view, then load
const ROW_ICONS = false; // true brings back the reason icon on every list row
const PEEK = 3; // rows shown per reason before "Show more"

const $ = (s) => document.querySelector(s);
const app = $(".app"), listEl = $("[data-rows]"), detailEl = $("[data-detail]");
const num = (n) => Math.round(n).toLocaleString("en-IN");
const rs = (n) => `Rs ${num(Math.abs(n))}`;
const plural = (n, one, many = one + "s") => `${num(n)} ${n === 1 ? one : many}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const shortName = (r) => r.short ?? r.from;
const pc = (v) => `${+v.toFixed(2)}%`;
// two kinds of coloured tag: a reason (what it is) and a status (how it's going)
const reasonTag = (id) => `<span class="kind k-${id}"><i></i>${typeOf(id).name}</span>`;
const status = (tone, text) => `<span class="stat ${tone}"><i></i>${text}</span>`;
const tile = (id) => `<span class="tile k-${id}">${icon(id)}</span>`;

// feed: "ok" | "late" (bank statement not in yet) | "failed" (gateway didn't answer)
const state = { queue: "all", route: null, id: cases[0].id, expanded: new Set(), rejecting: false, pick: null, feed: "ok", loading: false };
let hover = null; // route under the pointer, from a list row or a route button
const batches = []; // each accept is one batch, so one Undo brings all of it back
let lastBatch = null;

const byId = (id) => cases.find((c) => c.id === id);
// without the bank statement only two records can be compared, so only those mismatches are known
const known = (c) => state.feed === "ok" || (state.feed === "late" && (c.type === "refund" || c.type === "dup"));
const open = (f = () => true) => cases.filter((c) => c.status === "open" && known(c) && f(c));
// a case with your own answer leaves the AI's pile and waits for a person
const queueOf = (c) => (c.rejected ? "none" : c.type);
const inRoute = (c) => !state.route || c.route === state.route;
const similar = (c) => open((o) => o !== c && !o.rejected && o.type === c.type && o.route === c.route);
const canBulk = (c) => c.type === "fee" || c.type === "fx";

function visible() {
	if (state.queue === "cleared") return cases.filter((c) => c.status === "cleared" && inRoute(c));
	const at = (c) => TYPES.findIndex((t) => t.id === queueOf(c)); // same order as the grouped list on screen
	return open((c) => inRoute(c) && (state.queue === "all" || queueOf(c) === state.queue)).sort((a, b) => at(a) - at(b));
}

/* ---------- the AI's reason, and the evidence for and against it ---------- */
function reason(c) {
	const d = rs(diff(c)), r = RATES[c.route];
	const others = similar(c), fit = others.filter((o) => o.fits), odd = others.filter((o) => !o.fits);
	const doubt = cases.find((o) => o !== c && o.rejected && o.fits && o.type === c.type && o.route === c.route);
	let out;
	if (c.type === "fee" && c.fits) out = {
		title: `Probably the gateway's ${FEE_PCT}% fee`,
		yes: [`${d} is exactly ${FEE_PCT}% of ${rs(c.ledger)}`, "Ledger and gateway agree on the full amount", fit.length && `${plural(fit.length, "similar case")} short by the same ${FEE_PCT}%`],
		no: ["The bank statement has no line for the fee"],
	};
	else if (c.type === "fee") out = {
		title: `Short by ${pc(pct(c))}, not the gateway's ${FEE_PCT}%`, unsure: true,
		yes: ["Same route and gateway as the fee cases"],
		no: [`A ${FEE_PCT}% fee would be ${rs((c.ledger * FEE_PCT) / 100)}, but ${d} is missing`, "No other case is short by this share"],
	};
	else if (c.type === "fx" && c.fits) out = {
		title: "Probably the exchange rate moved",
		yes: [`${c.foreign} ${r.cur} at ${r.settled.toFixed(2)} is ${rs(c.bank)}, what the bank paid`, "The bank settled later than the ledger entry", fit.length && `${plural(fit.length, "similar case")} settled at the same rate`],
		no: ["The bank statement doesn't print the rate it used"],
	};
	else if (c.type === "fx") out = {
		title: "The exchange rate explains only part of this", unsure: true,
		yes: [`The rate fell from ${r.booked.toFixed(2)} to ${r.settled.toFixed(2)} today`],
		no: [`At ${r.settled.toFixed(2)} the bank should have paid ${rs(c.foreign * r.settled)}`, `${rs(c.foreign * r.settled - c.bank)} is still missing`],
	};
	else if (c.type === "refund") out = {
		title: c.refund === c.ledger ? "Probably a full refund the ledger missed" : "Probably a refund the ledger missed",
		yes: [`The gateway shows a refund of ${rs(c.refund)}`, state.feed === "ok" && "Gateway and bank agree with each other"],
		no: ["No one has recorded who approved the refund"],
	};
	else if (c.type === "dup") out = {
		title: "Probably charged twice",
		yes: [`The gateway has two payments of ${rs(c.ledger)}`, state.feed === "ok" && "The bank received both", "The ledger has one order"],
		no: ["Two real orders for the same amount would look the same"],
	};
	else if (c.type === "part") out = {
		title: "Probably the first part of a split payment",
		yes: [`${rs(c.bank)} arrived under the right reference`, "Ledger and gateway agree on the full amount"],
		no: [`Nothing yet says when the other ${d} will arrive`],
	};
	else out = {
		title: "No good reason found", unsure: true,
		yes: ["Ledger and gateway agree on the full amount"],
		no: c.bank ? [`${pc(pct(c))} short matches no known fee or rate`, "No refund or second payment on record"] : ["The bank has no entry with this reference", "No refund on record"],
	};
	if (doubt) out.no.unshift(`You rejected this reason for ${doubt.merchant}`);
	if (state.feed === "late") out.no.unshift("The bank statement isn't in yet");
	out.yes = out.yes.filter(Boolean);
	return { ...out, fit, odd };
}

/* ---------- three records, side by side ---------- */
const oddOne = (c) => (c.type === "refund" || c.type === "dup" ? 0 : 2); // which record disagrees: 0 ledger, 2 bank
// rows each source sent today: duplicates add one, a missing payment takes one away
const EXTRA = cases.filter((c) => c.type === "dup").length;
const SOURCES = [
	{ id: "ledger", name: "Own ledger", reading: "Reading your ledger", rows: TOTAL.payments },
	{ id: "gateway", name: "Gateway", reading: "Reading the gateway", rows: TOTAL.payments + EXTRA },
	{ id: "bank", name: "Bank", reading: "Reading the bank statement", rows: TOTAL.payments + EXTRA - cases.filter((c) => !c.bank && !c.refund).length },
];
function records(c) { // `x` marks the cells that disagree
	const r = RATES[c.route];
	const x = (v) => ({ v, x: true });
	const amounts = [c.ledger, c.gateway, c.bank].map((v, i) => {
		const text = i === 2 && !v && !c.refund ? "No entry" : rs(v);
		return i === oddOne(c) ? x(text) : text;
	});
	const extra = {
		fee: ["Fee", "None recorded", "Charged at settlement", x(c.fits ? "Not listed" : "Unknown")],
		fx: [`${r?.cur} rate`, r?.booked.toFixed(2), r?.booked.toFixed(2), x((c.settled ?? 0).toFixed(2))],
		refund: ["Refund", x("None recorded"), rs(c.refund ?? 0), "Taken off"],
		dup: ["Payments", x("1"), "2", "2"],
		part: ["Status", "Paid", "Paid in full", x("Part received")],
		none: ["Status", "Paid", "Paid in full", x(c.bank ? "Received" : "Not received")],
	}[c.type];
	const noEntry = c.type === "none" && !c.bank;
	const all = [["Amount", ...amounts], extra, ["Reference", c.id, c.id, noEntry ? x("No entry") : c.id], ["Time", c.time, c.gatewayTime, noEntry ? "None" : c.bankTime]];
	return state.feed === "late" ? all.map((row, i) => [...row.slice(0, 3), i ? "–" : "Not in yet"]) : all;
}
function table(c) {
	const late = state.feed === "late";
	const tag = (i) => (late && i === 2 ? status("warn", "Due 17:10") : i === oddOne(c) ? status("bad", "Differs") : status("good", "Agrees"));
	const cell = (v) => (v?.x ? `<td class="x"><mark>${v.v}</mark></td>` : `<td${late && (v === "–" || v === "Not in yet") ? ' class="wait"' : ""}><span>${v}</span></td>`);
	return `<table><thead><tr><td></td>${SOURCES.map((s, i) => `<th scope="col"><div>${icon(s.id)}<span>${s.name}</span>${tag(i)}<em aria-hidden="true">${num(s.rows)} rows</em></div></th>`).join("")}</tr></thead>
		<tbody>${records(c).map(([h, ...cells], i) => `<tr class="${i ? "" : "amt"}"><th scope="row">${h}</th>${cells.map(cell).join("")}</tr>`).join("")}</tbody></table>`;
}
const headline = (c) => {
	const d = diff(c);
	if (c.type === "refund" || c.type === "dup") return `Ledger is ${rs(d)} ${d < 0 ? "too high" : "too low"}`;
	return `Bank is ${rs(d)} short`;
};

/* ---------- every similar case as a dot, placed by how much of it is missing ---------- */
function plot(c, r) {
	const all = [...r.fit.slice(0, 1), c, ...r.fit.slice(1), ...r.odd]; // yours sits mid-stack
	const fee = c.type === "fee", max = fee ? 6 : 1.5, step = fee ? 2 : 0.5;
	const COLS = 4, PITCH = 9; // dots per row in a stack, px between dots
	const inRow = Math.min(COLS, all.filter((o) => o.fits).length);
	let n = 0;
	const dots = all.map((o) => {
		let dx = 0, dy = 0;
		if (o.fits) { const k = n++; dx = ((k % COLS) - (inRow - 1) / 2) * PITCH; dy = Math.floor(k / COLS) * PITCH; }
		const pos = `left:calc(${((pct(o) / max) * 100).toFixed(2)}% + ${dx}px);bottom:${dy}px`;
		if (o === c) return `<i class="dot me ${o.fits ? "" : "odd"}" style="${pos}"></i>`;
		return o.fits ? `<i class="dot" style="${pos}"></i>` : `<button type="button" class="dot odd" style="${pos}" data-case="${o.id}" data-key="dot-${o.id}" aria-label="${esc(o.merchant)}, short by ${pc(pct(o))}. Open this case"></button>`;
	});
	let ticks = "";
	for (let t = 0; t <= max + 1e-9; t += step) ticks += `<span style="left:${(t / max) * 100}%">${+t.toFixed(1)}%</span>`;
	const share = fee ? `${FEE_PCT}%` : "the rate change";
	return `<figure class="plot">
		<figcaption><strong>${plural(r.fit.length + r.odd.length, "similar case")} today</strong><span>${r.fit.length ? `${r.fit.length} short by ${share}${r.odd.length ? `, ${r.odd.length} not` : ""}` : `None short by ${share}`}</span></figcaption>
		<div class="dots">${dots.join("")}</div><div class="axis" aria-hidden="true">${ticks}</div>
		<p>Share of the payment missing at the bank</p></figure>`;
}

/* ---------- drawing the page ---------- */
const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
const matched = () => TOTAL.payments - open().length;
const shareText = (n) => `${((n / TOTAL.payments) * 100).toFixed(1)}% ${state.feed === "late" ? "agree so far" : "add up"}`;

function drawSide() {
	const failed = state.feed === "failed";
	const count = (q) => (failed ? "–" : q === "all" ? open().length : open((c) => queueOf(c) === q).length);
	const item = (id, name, n) => `<button type="button" data-queue="${id}" data-key="q-${id}" aria-pressed="${state.queue === id}">${icon(id)}<span>${name}</span><b data-n="${id}">${n}</b></button>`;
	$("[data-queues]").innerHTML = `<h2>Open</h2>${item("all", "All mismatches", count("all"))}
		<h2>By reason</h2>${TYPES.map((t) => item(t.id, t.name, count(t.id))).join("")}
		<h2>Done</h2>${item("cleared", "Cleared by you", cases.filter((c) => c.status === "cleared").length)}`;
	const n = open().length, routes = new Set(open().map((c) => c.route)).size;
	if (!state.loading) setText($("[data-sub]"), failed ? "The gateway didn't answer" : state.feed === "late" ? `Bank statement is late. ${n} found so far` : n ? `${plural(n, "mismatch", "mismatches")} open across ${plural(routes, "route")}` : "Nothing left to check today");
	drawClose();
}

// the clock is staged at 16:48 on every load, then runs in real time
const DEADLINE = 102 * 60_000, started = performance.now();
function drawClose(n = matched()) {
	const left = Math.max(0, Math.ceil((DEADLINE - (performance.now() - started)) / 60_000));
	if (state.feed === "failed") n = 0;
	const html = `<h2>${icon("clock")}Daily close, 18:30</h2><p><strong>${left ? `${Math.floor(left / 60)} h ${left % 60} min` : "Closed"}</strong>${left ? " left" : ""}</p>
		<div class="bar"><i style="transform:scaleX(${(n / TOTAL.payments).toFixed(4)})"></i></div>
		<p class="dim">${num(n)} of ${num(TOTAL.payments)} ${state.feed === "late" ? "agree so far" : "add up"}</p>`;
	const el = $("[data-close]");
	if (state.loading && el.firstChild) { // runs every frame while loading: touch only the two things that change
		el.querySelector(".bar i").style.transform = `scaleX(${(n / TOTAL.payments).toFixed(4)})`;
		setText(el.querySelector(".dim"), `${num(n)} of ${num(TOTAL.payments)} add up`);
		drawClose.was = "";
		return;
	}
	if (drawClose.was !== html) el.innerHTML = drawClose.was = html;
}
setInterval(() => state.loading || drawClose(), 5000);

const counts = () => Object.fromEntries(ROUTES.map((r) => [r.id, open((c) => c.route === r.id).length]));
function drawWorld() {
	const n = counts(), gap = open().reduce((s, c) => s + Math.abs(diff(c)), 0), failed = state.feed === "failed";
	$("[data-moved]").innerHTML = `<div class="sum"><h2>Rs ${(TOTAL.moved / 1e7).toFixed(1)} crore moved into India today</h2><span class="up ${state.feed === "ok" ? "" : "wait"}" data-up>${failed ? "Not matched yet" : shareText(matched())}</span></div>
		<p class="dim">${num(TOTAL.payments)} payments${failed ? "" : `, ${rs(gap)} in differences`}</p>
		<div class="split" aria-hidden="true">${ROUTES.map((r) => `<i class="c-${r.id}" data-seg="${r.id}" style="flex-grow:${r.share}"></i>`).join("")}</div>
		<div class="routes">${ROUTES.map((r) => `<button type="button" class="c-${r.id}" data-route="${r.id}" data-key="r-${r.id}" aria-pressed="${state.route === r.id}" aria-label="${r.from} to India, ${r.share}% of money moved, ${n[r.id]} open mismatches">
			<span class="who"><i></i>${shortName(r)}<b>${r.share}%</b></span><span class="dim">${failed ? "–" : n[r.id] ? n[r.id] + " open" : state.feed === "late" ? "None yet" : "Adds up"}</span></button>`).join("")}</div>`;
	light();
}
// one route is in colour at a time: the one you point at, else the one you picked, else the open case's own
function light() {
	const c = byId(state.id), lit = state.loading || state.feed === "failed" ? null : hover?.route ?? state.route ?? (c?.route || null);
	document.querySelectorAll("[data-seg],.routes [data-route]").forEach((el) => el.classList.toggle("lit", (el.dataset.seg ?? el.dataset.route) === lit));
	listEl.dataset.hl = hover?.from === "route" ? hover.route : "";
	for (const r of ROUTES) listEl.classList.toggle(`only-${r.id}`, hover?.from === "route" && hover.route === r.id);
	globe.update({ open: state.loading ? {} : counts(), route: state.route, lit });
}

function rowNote(c) {
	if (c.status === "cleared") return "";
	if (c.rejected) return status("mine", c.mine === "none" ? "Rejected" : `You: ${typeOf(c.mine).name.toLowerCase()}`);
	return c.fits ? "" : status("warn", "Doesn't fit");
}
const row = (c) => `<button type="button" class="row ${ROW_ICONS ? "with-icon" : ""}" data-case="${c.id}" data-key="c-${c.id}" data-flip="${c.id}" data-r="${c.route}" aria-current="${c.id === state.id}">
	${ROW_ICONS ? tile(queueOf(c)) : ""}<span class="n">${esc(c.merchant)}</span><span class="d">${diff(c) < 0 ? "−" : "+"}${num(Math.abs(diff(c)))}</span>
	<span class="s"><span>${shortName(routeOf(c.route))} · ${c.time}</span>${rowNote(c)}</span><span class="s of">of ${num(c.ledger)}</span></button>`;
function peek(cs, key) {
	const all = state.expanded.has(key) || cs.length <= PEEK + 1;
	return (all ? cs : cs.slice(0, PEEK)).map(row).join("") + (all ? "" : `<button type="button" class="more" data-more="${key}" data-key="m-${key}" data-flip="m-${key}">Show ${cs.length - PEEK} more</button>`);
}
const group = (key, head, cs, extra = "") => (cs.length ? `<div class="group"><h3 data-flip="g-${key}">${head}<b>${cs.length}</b>${extra}</h3>${peek(cs, key)}</div>` : "");
function drawList(keepScroll = true) {
	const top = listEl.scrollTop, list = visible();
	const name = state.queue === "all" ? "All mismatches" : state.queue === "cleared" ? "Cleared by you" : typeOf(state.queue).name;
	$("[data-list-head]").innerHTML = `<h2>${name}<b data-pile>${state.feed === "failed" && state.queue !== "cleared" ? "–" : list.length}</b></h2>${state.route ? `<button type="button" class="filter c-${state.route}" data-do="all-routes" data-key="all-routes" aria-label="Remove the ${routeOf(state.route).from} filter"><i></i>${shortName(routeOf(state.route))} to India <span>×</span></button>` : `<span class="dim">Difference, Rs</span>`}`;
	let html;
	if (!list.length) html = `<p class="empty">${state.queue === "cleared" ? "Cases you accept are listed here, and you can undo them." : state.feed === "failed" ? "Mismatches appear here once all three records are in." : state.route ? `Nothing open here from ${routeOf(state.route).from}.` : state.feed === "late" ? "Nothing here can be checked until the bank statement is in." : "Nothing open here."}</p>`;
	else if (state.queue === "cleared") html = [...batches].reverse().map((b) => group("b" + b.id, b.label, list.filter((c) => c.batch === b.id), `<button type="button" data-undo="${b.id}" data-key="u-${b.id}">Undo</button>`)).join("");
	else if (state.queue === "all") html = TYPES.map((t) => group(t.id, reasonTag(t.id), list.filter((c) => queueOf(c) === t.id))).join("");
	else html = `<div class="flat">${list.map(row).join("")}</div>`;
	listEl.innerHTML = html;
	listEl.scrollTop = keepScroll ? top : 0;
}

const ICONS = { "accept-all": "check", accept: "check", "clear-mine": "check", reject: "pen", restore: "undo", retry: "undo" };
const LOCKS = new Set(["accept-all", "accept", "clear-mine"]); // nothing can be cleared on two records out of three
const btn = (act, label, { cls = "", off = false, ic = ICONS[act], key = "" } = {}) => `<button type="button" class="btn ${cls}" data-do="${act}" data-key="${act}" ${key ? `aria-keyshortcuts="${key === "Esc" ? "Escape" : key}"` : ""} ${off || (LOCKS.has(act) && state.feed !== "ok") ? "disabled" : ""}>${ic ? icon(ic) : ""}${label}${key ? `<kbd aria-hidden="true">${key}</kbd>` : ""}</button>`;

function blank(title, text, act = "") { detailEl.innerHTML = `<div class="blank"><h2>${title}</h2><p>${text}</p>${act}</div>`; }
function drawDetail() {
	const c = byId(state.id);
	if (state.feed === "failed" && c?.status !== "cleared") return blank("The gateway didn't answer", "Your ledger and the bank statement are in. Nothing can be matched without the gateway.", btn("retry", "Try again", { cls: "main" }));
	if (!c) {
		const total = open().length;
		if (total) return blank("Nothing to check here", `${plural(total, "mismatch", "mismatches")} still open on other routes or reasons.`, btn("show-all", "Show all mismatches"));
		return state.feed === "late" ? blank("Waiting for the bank statement", "It is due at 17:10.", btn("retry", "Check again")) : blank("Everything adds up", `All ${num(TOTAL.payments)} payments are matched or explained. Today can close.`, batches.length ? btn("undo", `Undo the last ${plural(batches.at(-1).ids.length, "case")}`, { ic: "undo" }) : "");
	}
	const r = reason(c), mine = c.mine && c.mine !== "none";
	let why, act, showPlot = false;
	if (c.status === "cleared") {
		const b = batches.find((q) => q.id === c.batch);
		why = `<h3><span>Cleared: ${b.label.toLowerCase()}</span></h3><p class="dim">${b.ids.length > 1 ? `Accepted together with ${plural(b.ids.length - 1, "similar case")}.` : "Accepted on its own."}</p>`;
		act = `<button type="button" class="btn" data-undo="${b.id}" data-key="undo-batch">${icon("undo")}Undo${b.ids.length > 1 ? ` all ${b.ids.length}` : ""}</button>`;
	} else if (state.rejecting) {
		const opts = [...TYPES.filter((t) => t.id !== "none" && (t.id !== c.type || !c.fits)), { id: "none", name: "I don't know yet" }];
		why = `<h3 id="pick-h"><span>What do you think happened?</span></h3><div class="picks" role="radiogroup" aria-labelledby="pick-h">${opts.map((o) => `<label><input type="radio" name="why" value="${o.id}" data-key="p-${o.id}" ${state.pick === o.id ? "checked" : ""}><span>${o.name}</span></label>`).join("")}</div>
			<p class="dim">The case stays open.${c.fits && canBulk(c) && r.fit.length ? ` The ${plural(r.fit.length, "similar case")} will show that you disagreed.` : ""}</p>`;
		act = btn("save-reject", r.unsure || c.rejected ? "Save my reason" : "Reject the AI's reason", { cls: "main", off: !state.pick }) + btn("cancel-reject", "Cancel", { key: "Esc" });
	} else if (c.rejected) {
		why = `<h3><span>${mine ? `Your reason: ${typeOf(c.mine).name.toLowerCase()}` : "Waiting for a reason"}</span></h3><p class="dim">${r.unsure ? "The AI couldn't explain this one." : `The AI said “${r.title}”. You disagreed.`}</p>`;
		act = (mine ? btn("clear-mine", "Clear with my reason", { cls: "main", key: "A" }) : "") + btn("reject", mine ? "Change reason" : "Choose a reason", { cls: mine ? "" : "main", key: "R" }) + btn("restore", "Undo my answer", { cls: "quiet" });
	} else {
		showPlot = canBulk(c) && r.fit.length + r.odd.length > 0;
		why = `<h3><span>${r.title}</span></h3><ul class="ev">${r.yes.map((t) => `<li class="yes"><b class="sr">Supports: </b><span>${t}</span></li>`).join("")}${r.no.map((t) => `<li class="no"><b class="sr">Against: </b><span>${esc(t)}</span></li>`).join("")}</ul>`;
		const bulk = canBulk(c) && r.fit.length;
		if (r.unsure) act = btn("reject", "Choose a reason", { cls: "main", key: "R" }) + (canBulk(c) ? `<span class="note">Never accepted in bulk, because it doesn't fit</span>` : "");
		else act = (bulk ? btn("accept-all", `Accept this and ${r.fit.length} similar`, { cls: "main", key: "A" }) + btn("accept", "Accept only this", { ic: null }) : btn("accept", "Accept reason", { cls: "main", key: "A" })) + btn("reject", "Reject", { cls: "quiet", ic: "x", key: "R" })
			+ (state.feed === "late" ? "" : bulk && r.odd.length ? `<span class="note">${r.odd.length} that ${r.odd.length === 1 ? "doesn't fit stays" : "don't fit stay"} open</span>` : "");
	}
	if (state.feed === "late" && c.status === "open" && !state.rejecting) act += `<span class="note">Accept unlocks when the bank is in</span>${btn("retry", "Check again", { ic: null })}`;
	detailEl.innerHTML = `<header>${tile(queueOf(c))}<div><h2><span>${esc(c.merchant)}</span>${reasonTag(queueOf(c))}${c.status === "cleared" ? status("good", "Cleared") : rowNote(c)}</h2><p class="dim"><span>${c.id} · ${routeOf(c.route).from} to India</span></p></div><p class="gap"><span>${headline(c)}</span></p></header>
		${table(c)}<div class="why ${showPlot ? "two" : ""}"><div>${why}</div>${showPlot ? plot(c, r) : ""}</div><footer>${act}</footer>`;
}

function draw({ keepScroll = true } = {}) {
	const key = document.activeElement?.dataset?.key; // redrawing must not lose keyboard focus
	drawSide(); drawWorld(); drawList(keepScroll); drawDetail();
	if (key && document.activeElement?.dataset?.key !== key) (document.querySelector(`[data-key="${CSS.escape(key)}"]:not(:disabled)`) ?? $("[data-detail] .btn:not(:disabled)"))?.focus({ preventScroll: true });
}

/* ---------- loading: three sources arrive, the pile shrinks to what doesn't add up ----------
   The finished page is drawn first and its text is covered, so nothing can jump when it appears. */
const AT = [0.16, 0.32, 0.48], MATCHED = 0.86; // shares of the whole sequence: each source in, then matching done
let stopLoad = null;
function load({ from = 0 } = {}) {
	stopLoad?.();
	if (still()) return finishLoad();
	Object.assign(state, { loading: true, rejecting: false, pick: null });
	hover = null;
	toast(null);
	app.classList.add("loading");
	$("main").setAttribute("aria-busy", "true");
	draw({ keepScroll: false });
	const goal = open().length, skip = from ? AT[from - 1] : 0; // `from` = sources that are already in
	let shown = -1;
	const step = (q) => {
		const p = skip + q * (1 - skip), n = AT.filter((a) => p >= a).length;
		if (n !== shown) {
			shown = n;
			detailEl.querySelectorAll("tr").forEach((tr) => [...tr.children].forEach((cell, i) => { if (i) { cell.classList.toggle("in", i <= n); cell.classList.toggle("now", i === n + 1); } }));
			setText($("[data-sub]"), n < 3 ? SOURCES[n].reading : "Matching payments");
		}
		const m = Math.min(1, Math.max(0, (p - AT[2]) / (MATCHED - AT[2]))), done = Math.round((TOTAL.payments - goal) * (1 - (1 - m) ** 3));
		setText($("[data-pile]"), num(TOTAL.payments - done));
		setText($("[data-up]"), shareText(done));
		drawClose(done);
		return p < MATCHED;
	};
	step(0);
	app.style.setProperty("--src", `${T.load * AT[0]}ms`);
	stopLoad = timeline(T.load * (MATCHED - skip), (q) => step((q * (MATCHED - skip)) / (1 - skip)), () => finishLoad(true));
}
function finishLoad(gently = false) {
	stopLoad?.();
	stopLoad = null;
	state.loading = false;
	app.classList.remove("loading");
	$("main").removeAttribute("aria-busy");
	draw();
	if (gently) { arrive([...listEl.querySelectorAll("[data-flip]")].slice(0, 14)); if (byId(state.id)) lineUp(detailEl); }
}
// any click or key skips to the end
addEventListener("pointerdown", (e) => { swallow = false; if (state.loading) { e.preventDefault(); e.stopPropagation(); finishLoad(); swallow = true; setTimeout(() => (swallow = false), 400); } }, true);
addEventListener("click", (e) => { if (swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); } }, true);
let swallow = false;
document.addEventListener("visibilitychange", () => document.hidden && state.loading && finishLoad());

/* ---------- actions ---------- */
function toast(text) { $("[data-toast]").hidden = !text; $("[data-toast-text]").textContent = text ?? ""; }
function select(id, { reveal = false, move = true } = {}) {
	const same = id === state.id && !state.rejecting;
	Object.assign(state, { id, rejecting: false, pick: null });
	const c = byId(id);
	if (reveal) {
		if (!visible().includes(c)) Object.assign(state, { queue: "all", route: null });
		state.expanded.add(queueOf(c));
	}
	draw();
	if (move && !same) lineUp(detailEl);
	if (reveal) keepInView(true);
}
function keepInView(centre = false) { // scrolls the list only; scrollIntoView would also move the canvas around this frame
	const b = listEl.querySelector('.row[aria-current="true"]')?.getBoundingClientRect(), v = listEl.getBoundingClientRect();
	if (!b) return;
	if (centre && (b.top < v.top + 38 || b.bottom > v.bottom)) listEl.scrollTop += b.top - v.top - v.height / 2;
	else if (b.bottom > v.bottom) listEl.scrollTop += b.bottom - v.bottom + 8;
	else if (b.top < v.top + 38) listEl.scrollTop -= v.top + 38 - b.top;
}
function refilter(change) {
	const was = state.id;
	Object.assign(state, change, { rejecting: false, pick: null });
	const list = visible();
	if (!list.some((c) => c.id === state.id)) state.id = list[0]?.id ?? null;
	draw({ keepScroll: false });
	if (state.id && state.id !== was) lineUp(detailEl);
}
// change the list, then let the rows travel to their new places
function shift(change, after) {
	const rows = noteRows(listEl), dots = noteDots(detailEl);
	change();
	draw();
	moveRows(listEl, rows);
	after?.(dots);
}
function clear(ids, label) {
	shift(() => {
		const first = byId(ids[0]), before = visible(), at = before.indexOf(first);
		const id = (batches.at(-1)?.id ?? 0) + 1;
		batches.push({ id, ids, label, queue: state.queue, route: state.route });
		ids.forEach((i) => Object.assign(byId(i), { status: "cleared", batch: id }));
		lastBatch = id;
		// next up: a look-alike that didn't fit, otherwise the next one down
		const next = similar(first).find((c) => !c.fits) ?? before.slice(at + 1).find((c) => c.status === "open") ?? visible()[0];
		Object.assign(state, { id: next?.id ?? null, rejecting: false, pick: null });
		toast(`${plural(ids.length, "case")} cleared`);
	}, (dots) => { if (ids.length > 1) drainDots(detailEl, dots); else if (state.id) lineUp(detailEl); bump($("[data-n=cleared]")); });
}
function undo(id) {
	const i = batches.findIndex((b) => b.id === id);
	if (i < 0) return;
	const [b] = batches.splice(i, 1);
	shift(() => {
		b.ids.forEach((q) => Object.assign(byId(q), { status: "open", batch: null }));
		lastBatch = batches.at(-1)?.id ?? null;
		toast(null);
		Object.assign(state, { queue: b.queue, route: b.route, id: b.ids[0], rejecting: false, pick: null });
	}, () => { if (b.ids.length > 1) refillDots(detailEl); keepInView(true); });
}

const actions = {
	accept: (c) => clear([c.id], typeOf(c.type).name),
	"accept-all": (c) => clear([c.id, ...reason(c).fit.map((o) => o.id)], typeOf(c.type).name),
	reject: (c) => { state.rejecting = true; state.pick = c.mine; draw(); (detailEl.querySelector("input:checked") ?? detailEl.querySelector("input"))?.focus({ preventScroll: true }); },
	"cancel-reject": () => { state.rejecting = false; draw(); },
	"save-reject": (c) => shift(() => { Object.assign(c, { rejected: true, mine: state.pick }); state.rejecting = false; if (!visible().includes(c)) state.queue = "all"; state.expanded.add("none"); toast(null); }, () => bump($("[data-n=none]"))),
	restore: (c) => shift(() => { Object.assign(c, { rejected: false, mine: null }); if (!visible().includes(c)) state.queue = "all"; }, () => bump($(`[data-n=${c.type}]`))),
	"clear-mine": (c) => clear([c.id], typeOf(c.mine).name),
	"all-routes": () => refilter({ route: null }),
	"show-all": () => refilter({ route: null, queue: "all" }),
	undo: () => lastBatch && undo(lastBatch),
	dismiss: () => toast(null),
	retry: () => { const from = state.feed === "late" ? 2 : 0; setFeed("ok", from); },
	replay: () => setFeed("ok"),
	tune: () => togglePanel(),
	"tune-reset": () => { resetTimings(); drawPanel(); },
};
const setRoute = (id) => refilter({ route: state.route === id ? null : id });
function setFeed(feed, from = 0) {
	Object.assign(state, { feed, queue: "all", route: null });
	state.id = visible()[0]?.id ?? null;
	if (feed === "ok") load({ from }); else { finishLoad(); toast(null); }
	drawPanel();
}
function setPreview(v) { // the states a real desk has to handle, one click away
	if (v !== "cleared") return setFeed(v);
	stopLoad?.();
	state.feed = "ok";
	const ids = open().map((c) => c.id);
	if (ids.length) { batches.push({ id: (batches.at(-1)?.id ?? 0) + 1, ids, label: "Cleared for this preview", queue: "all", route: null }); ids.forEach((i) => Object.assign(byId(i), { status: "cleared", batch: batches.at(-1).id })); lastBatch = batches.at(-1).id; }
	Object.assign(state, { queue: "all", route: null, id: null });
	finishLoad(); toast(null); drawPanel();
}

/* ---------- timing panel ---------- */
$("[data-tools]").innerHTML = `<button type="button" class="btn small" data-do="replay" data-key="replay">${icon("undo")}Replay loading</button>${TUNE ? `<button type="button" class="btn small" data-do="tune" data-key="tune" aria-expanded="false">Tune<kbd aria-hidden="true">T</kbd></button>` : ""}`;
function drawPanel() {
	const el = $("[data-tune]");
	if (el.hidden) return;
	const now = state.feed !== "ok" ? state.feed : open().length ? "ok" : "cleared";
	el.innerHTML = `<h2>Timing, ms</h2>${Object.keys(NAMES).map((k) => `<label><span>${NAMES[k]}</span><output>${T[k]}</output><input type="range" data-t="${k}" min="${LIMITS[k][0]}" max="${LIMITS[k][1]}" step="10" value="${T[k]}"></label>`).join("")}
		<h2>Show a state</h2><div class="states">${[["ok", "Normal"], ["late", "Bank is late"], ["failed", "Loading failed"], ["cleared", "All cleared"]].map(([v, n]) => `<button type="button" class="btn small" data-preview="${v}" data-key="pv-${v}" aria-pressed="${now === v}">${n}</button>`).join("")}</div>
		<button type="button" class="btn small quiet" data-do="tune-reset" data-key="tune-reset">Reset timings</button>`;
}
function togglePanel(show = $("[data-tune]").hidden) {
	if (!TUNE) return;
	$("[data-tune]").hidden = !show;
	$("[data-do=tune]").setAttribute("aria-expanded", String(show));
	drawPanel();
}
onTimings(drawPanel);

/* ---------- input ---------- */
document.addEventListener("click", (e) => {
	const t = e.target.closest("button");
	if (!t || t.disabled) return;
	const d = t.dataset;
	if (d.do) actions[d.do](byId(state.id));
	else if (d.undo) undo(Number(d.undo));
	else if (d.case) select(d.case, { reveal: t.classList.contains("dot") });
	else if (d.queue) refilter({ queue: d.queue });
	else if (d.route) setRoute(d.route);
	else if (d.preview) { setPreview(d.preview); $(`[data-preview=${d.preview}]`)?.focus({ preventScroll: true }); }
	else if (d.more) shift(() => state.expanded.add(d.more));
});
document.addEventListener("change", (e) => { if (e.target.name === "why") { state.pick = e.target.value; draw(); } });
document.addEventListener("input", (e) => { const k = e.target.dataset?.t; if (k) { setTiming(k, Number(e.target.value)); e.target.previousElementSibling.textContent = e.target.value; } });

// pointing at a route lights its cases, pointing at a case lights its route. Only classes change, nothing is redrawn
function point(e) {
	if (state.loading) return;
	const r = e.target.closest?.("[data-route]"), c = e.target.closest?.(".row");
	const next = r ? { route: r.dataset.route, from: "route" } : c ? { route: c.dataset.r, from: "case" } : null;
	if (next?.route === hover?.route && next?.from === hover?.from) return;
	hover = next;
	light();
}
document.addEventListener("pointerover", (e) => e.pointerType !== "touch" && point(e));
document.documentElement.addEventListener("pointerleave", () => { if (hover) { hover = null; light(); } });

document.addEventListener("keydown", (e) => {
	if (state.loading) { if (!["Shift", "Control", "Alt", "Meta"].includes(e.key)) { e.preventDefault(); finishLoad(); } return; }
	const mod = e.ctrlKey || e.metaKey, typing = e.target.closest?.("input");
	if (mod && e.key.toLowerCase() === "z" && lastBatch) { e.preventDefault(); return undo(lastBatch); }
	if (e.key === "Escape") { if (state.rejecting) actions["cancel-reject"](); else togglePanel(false); return; }
	if (mod || e.altKey || typing) return;
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		const rows = [...listEl.querySelectorAll(".row")], next = rows[rows.findIndex((r) => r.dataset.case === state.id) + (e.key === "ArrowDown" ? 1 : -1)];
		e.preventDefault();
		if (!next) return;
		const id = next.dataset.case;
		select(id, { move: false }); // used dozens of times a day, so it has to be instant
		keepInView();
		listEl.querySelector(`[data-case="${id}"]`)?.focus({ preventScroll: true });
		return;
	}
	if (e.repeat) return; // holding A must not clear case after case
	const press = (sel) => { const b = detailEl.querySelector(sel); if (b) { e.preventDefault(); b.click(); } };
	const k = e.key.toLowerCase();
	if (k === "a" && !state.rejecting) press("[data-do=accept-all]:not(:disabled), [data-do=accept].main:not(:disabled), [data-do=clear-mine]:not(:disabled)");
	else if (k === "r" && !state.rejecting) press("[data-do=reject]");
	else if (k === "t") togglePanel();
});

const globe = mountGlobe($("[data-globe]"), { onRoute: setRoute, start: counts() });
if (EMBED && !still()) {
	state.loading = true;
	app.classList.add("loading");
	draw();
	const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; seen.disconnect(); if (state.loading) load(); }, { threshold: 0.4 });
	seen.observe(app);
} else load();
