// Not a node script — paste as the `program` of `mcp__framer__exec` (Framer MCP, read-only).
// Lists every layout/text attribute a breakpoint overrides vs the Desktop original. Set PAGE_ID first
// (branding = qlofQkFzd, sukhisoul = goGM9_0NH). Replica node ids are `<breakpoint id><original id>`.
const PAGE_ID = "goGM9_0NH"
const { tree } = api
const A = ["width","height","minWidth","maxWidth","minHeight","layout","stackDirection","stackDistribution","stackAlignment","stackWrapEnabled","gap","padding","fontSize","fontWeight","lineHeight","textAlignment","visible","gridColumns","aspectRatio","position"]
const page = tree.get(PAGE_ID)
const bps = page.children.map(c => tree.get(c.id ?? c))
const out = {}
for (const bpName of ["Phone", "Tablet"]) {
  const bp = bps.find(b => b.name === bpName)
  if (!bp) continue
  const prefix = bp.id
  const nm = n => (n.name || (n.type === "RichTextNode" ? (tree.getInnerText(n) || "").slice(0, 24) : n.type)).slice(0, 26)
  const list = []
  for (const n of tree.walk(bp.id)) {
    if (n.id === prefix || !n.id.startsWith(prefix)) continue
    const orig = tree.get(n.id.slice(prefix.length))
    if (!orig || orig.visible === false) continue
    const d = []
    for (const k of A) { const a = JSON.stringify(n[k]), b = JSON.stringify(orig[k]); if (a !== b) d.push(`${k}:${b}→${a}`) }
    if (d.length) list.push(`${orig.id} ${nm(orig)} | ${d.join("; ")}`)
  }
  out[bpName] = list
}
return out
