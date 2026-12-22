// SAMPLE DATA. Every company, payment and exchange rate here is invented.
// Amounts are whole rupees. A case's difference is always bank minus own ledger, so nothing is typed in twice.
export const TOTAL = { moved: 42_000_000, payments: 2846 };
export const FEE_PCT = 2;

export const ROUTES = [
	{ id: "ae", from: "UAE", share: 35 },
	{ id: "us", from: "United States", short: "US", share: 28 },
	{ id: "gb", from: "United Kingdom", short: "UK", share: 20 },
	{ id: "sg", from: "Singapore", share: 10 },
	{ id: "de", from: "Germany", share: 7 },
];
export const routeOf = (id) => ROUTES.find((r) => r.id === id);

export const TYPES = [
	{ id: "fee", name: "Gateway fee" },
	{ id: "fx", name: "Exchange rate" },
	{ id: "refund", name: "Refund" },
	{ id: "dup", name: "Duplicate" },
	{ id: "part", name: "Partial payment" },
	{ id: "none", name: "No reason found" },
];
export const typeOf = (id) => TYPES.find((t) => t.id === id);

// booked = the rate in the ledger, settled = the rate the bank used
export const RATES = { us: { cur: "USD", booked: 88.4, settled: 88.05 }, gb: { cur: "GBP", booked: 118.2, settled: 117.6 } };

// same sequence every load, so both themes show identical cases
let seed = 20261222;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const between = (a, b, step) => a + step * Math.floor(rnd() * ((b - a) / step + 1));

const A = ["Nilaya", "Teakline", "Copperleaf", "Bluegrain", "Harbour Thread", "Pallav", "Orchid & Oar", "Saltmarsh", "Indigo Kiln", "Marigold Lane", "Fernhill", "Quiet Loom", "Banyan Row", "Tidewell", "Lotus Yard", "Ambervale"];
const B = ["Ceramics", "Studio", "Exports", "Foods", "Tours"];
let made = 0;
const merchant = () => { const i = made++; return `${A[i % A.length]} ${B[(i + Math.floor(i / A.length)) % B.length]}`; };
const clock = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export const cases = [];
function add(type, route, ledger, gateway, bank, more = {}) {
	const at = more.at ?? between(9 * 60 + 5, 16 * 60 + 20, 1);
	cases.push({
		type, route, ledger, gateway, bank, merchant: merchant(), fits: true, at,
		time: clock(at), gatewayTime: clock(at + 1), bankTime: clock(at + 12 + (cases.length % 9)),
		status: "open", batch: null, rejected: false, mine: null, ...more,
	});
}

// UAE route: 42 payments short at the bank. 39 are short by exactly 2%, 3 are not.
add("fee", "ae", 18500, 18500, 18130, { at: 9 * 60 + 2 });
for (let i = 0; i < 38; i++) { const a = between(4000, 42000, 50); add("fee", "ae", a, a, a - (a * FEE_PCT) / 100); }
add("fee", "ae", 26500, 26500, 26500 - 371, { fits: false });
add("fee", "ae", 14000, 14000, 14000 - 406, { fits: false });
add("fee", "ae", 31000, 31000, 31000 - 1550, { fits: false });

// Exchange rate: the bank settled later, at a lower rate
const fx = (route, foreign, settled = RATES[route].settled, fits = true) => {
	const a = Math.round(foreign * RATES[route].booked);
	add("fx", route, a, a, Math.round(foreign * settled), { foreign, settled, fits });
};
[420, 180, 640, 260, 900].forEach((v) => fx("us", v));
[140, 380, 220].forEach((v) => fx("gb", v));
fx("gb", 300, 116.9, false);

const refund = (route, a, back) => add("refund", route, a, a - back, a - back, { refund: back });
refund("us", 12400, 4000); refund("us", 28750, 28750); refund("us", 9300, 1550); refund("us", 41200, 10300);
refund("gb", 16800, 5600); refund("gb", 7450, 7450);

const dup = (route, a) => add("dup", route, a, a * 2, a * 2);
dup("ae", 9600); dup("ae", 21350); dup("us", 13900); dup("us", 5250); dup("gb", 17600);

const part = (route, a, got) => add("part", route, a, a, got);
part("ae", 50000, 30000); part("us", 36000, 18000); part("gb", 24000, 16000); part("gb", 62000, 31000);

add("none", "gb", 22750, 22750, 21112);
add("none", "gb", 19980, 19980, 0);

cases.sort((a, b) => a.at - b.at);
cases.forEach((c, n) => (c.id = `P-${48210 + n * 37}`));

export const diff = (c) => c.bank - c.ledger;
export const pct = (c) => (Math.abs(diff(c)) / c.ledger) * 100;
