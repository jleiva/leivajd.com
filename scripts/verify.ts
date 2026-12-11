/**
 * Compares the Next.js site with the baseline snapshot of the Gatsby site
 * (`baseline/`, a local crawl of https://leivajd.com; see PLAN.md, M0).
 *
 *   npm run build && npm run verify          # starts `next start` itself
 *   npm run verify -- --url https://preview   # checks a running deployment
 *
 * Checks: every baseline URL, the canonical <main> of every page, list page
 * entries, the RSS feed, and the parsed microformats. Differences already
 * explained in PLAN.md are listed in EXPECTED below; anything else fails.
 */
import { spawn, type ChildProcess } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import type { Element, Root, RootContent } from "hast"
import { mf2 } from "microformats-parser"
import rehypeParse from "rehype-parse"
import { unified } from "unified"

const ROOT = path.resolve(import.meta.dirname, "..")
const BASELINE = path.join(ROOT, "baseline")
const PORT = 3199

// ── Known differences ────────────────────────────────────────────────────────

/** Pages whose content differs from the live site on purpose. */
const EXPECTED: Record<string, string> = {
  "/": "bio uses master's text (Sysdig), never deployed to the live site",
  "/nota/introduccion-pwa": "fixed PWA Builder link (M2)",
  "/nota/links-accesibles": "stray <a> put in backticks (M2)",
  "/nota/react-fundamentals": "CommonMark: heading after a list item (M2)",
  "/nota/ooh-yeah-react": "CommonMark: heading after a list item (M2)",
}
/** Baseline URLs that are intentionally gone. */
const REMOVED: string[] = []
/** URLs that are new in the port. */
const ADDED = ["/recordar/five-responsive-web-design-pitfalls-avoid"]
/** Feed GUID changes: the draft is excluded, the duplicate slug got its own URL. */
const FEED_REMOVED = ["/recordar/imagenes-decorativas"]
const FEED_ADDED = ADDED
/** Excerpt (RSS description) differences from Gatsby's whitespace quirks. */
const MAX_DESCRIPTION_DIFFS = 4

// ── Reporting ────────────────────────────────────────────────────────────────

let failures = 0
const fail = (msg: string) => {
  failures++
  console.log(`  ✗ ${msg}`)
}
const ok = (msg: string) => console.log(`  ✓ ${msg}`)
const note = (msg: string) => console.log(`  · ${msg}`)
const section = (title: string) => console.log(`\n${title}`)

// ── HTML canonicalization ────────────────────────────────────────────────────

const parser = unified().use(rehypeParse)
const VOID = new Set([
  "br",
  "img",
  "hr",
  "input",
  "meta",
  "link",
  "source",
  "wbr",
])
const MICROFORMAT = /^(h|p|u|dt|e)-/

/** CSS Module class → "*.local", for both Gatsby and Next/Turbopack names. */
function normClass(c: string): string {
  const gatsby = c.match(/^[a-z-]+-module--(\w+)--[\w-]+$/)
  if (gatsby) return `*.${gatsby[1]}`
  const next = c.match(/^_?[A-Za-z0-9-]{6}_([A-Za-z]\w*)$/)
  if (next && !MICROFORMAT.test(c)) return `*.${next[1]}`
  return c
}

function attrsOf(el: Element): string {
  const parts: string[] = []
  for (const [key, raw] of Object.entries(el.properties ?? {})) {
    if (raw === undefined || raw === null || raw === false) continue
    let value = Array.isArray(raw) ? raw.join(" ") : String(raw)
    if (key === "className") value = value.split(/\s+/).map(normClass).join(" ")
    if (el.tagName === "img" && key === "src" && /headshot/.test(value))
      value = "HEADSHOT"
    parts.push(`${key.toLowerCase()}="${value}"`)
  }
  return parts.sort().join(" ")
}

function tokens(node: Root | RootContent, out: string[] = []): string[] {
  if (node.type === "text") {
    const t = node.value.replace(/\s+/g, " ").trim()
    if (t) out.push(t)
  } else if (node.type === "element") {
    out.push(
      `<${node.tagName}${node.properties ? " " + attrsOf(node) : ""}>`.replace(
        " >",
        ">",
      ),
    )
    for (const child of node.children) tokens(child, out)
    if (!VOID.has(node.tagName)) out.push(`</${node.tagName}>`)
  } else if (node.type === "root") {
    for (const child of node.children) tokens(child, out)
  }
  return out
}

function find(
  node: Root | RootContent,
  test: (el: Element) => boolean,
): Element | undefined {
  if (node.type === "element" && test(node)) return node
  if ("children" in node) {
    for (const child of node.children) {
      const hit = find(child, test)
      if (hit) return hit
    }
  }
  return undefined
}

const hasClass = (el: Element, local: string) =>
  String((el.properties?.className as string[] | undefined)?.join(" ") ?? "")
    .split(" ")
    .some(c => normClass(c) === `*.${local}`)

/**
 * The page content: <main>, or for /work (no <main>) the element holding its
 * `.wrap` block and footer. The wrappers around that differ between Gatsby
 * and Next.js.
 */
function content(html: string): Element {
  const tree = parser.parse(html)
  const main = find(tree, el => el.tagName === "main")
  if (main) return main
  const holder = find(tree, el =>
    el.children.some(c => c.type === "element" && hasClass(c, "wrap")),
  )
  if (!holder) throw new Error("page has neither <main> nor a .wrap block")
  return { ...holder, properties: {} }
}

/** `el` with every element matching `test` removed. */
function without(el: Element, test: (el: Element) => boolean): Element {
  return {
    ...el,
    children: el.children
      .filter(c => !(c.type === "element" && test(c)))
      .map(c => (c.type === "element" ? without(c, test) : c)),
  }
}

const isPager = (el: Element) => el.tagName === "ul" && hasClass(el, "pager")
const isEntry = (el: Element) =>
  el.tagName === "div" &&
  String(el.properties?.className ?? "").includes("h-entry")

function entries(el: Element): Map<string, string> {
  const out = new Map<string, string>()
  const walk = (n: Element) => {
    for (const c of n.children) {
      if (c.type !== "element") continue
      if (isEntry(c)) {
        const t = tokens(c)
        const href = t
          .join(" ")
          .match(/href="(\/(?:recordar|nota|note)\/[^"]+)"/)?.[1]
        const key =
          href ?? t.join(" ").match(/href="([^"]+)"/)?.[1] ?? t.join(" ")
        out.set(key, t.join("\n"))
      } else walk(c)
    }
  }
  walk(el)
  return out
}

function firstDiff(a: string[], b: string[]): string {
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  return `live: ${a.slice(i, i + 3).join(" ")}\n      ours: ${b.slice(i, i + 3).join(" ")}`
}

// ── Server ───────────────────────────────────────────────────────────────────

async function startServer(): Promise<{ base: string; proc?: ChildProcess }> {
  const urlArg = process.argv.indexOf("--url")
  if (urlArg !== -1)
    return { base: process.argv[urlArg + 1].replace(/\/$/, "") }

  if (!fs.existsSync(path.join(ROOT, ".next", "BUILD_ID"))) {
    throw new Error("No production build found. Run `npm run build` first.")
  }
  const proc = spawn(
    path.join(ROOT, "node_modules", ".bin", "next"),
    ["start", "-p", String(PORT)],
    {
      cwd: ROOT,
      stdio: "ignore",
    },
  )
  const base = `http://localhost:${PORT}`
  for (let i = 0; i < 60; i++) {
    try {
      await fetch(base)
      return { base, proc }
    } catch {
      await new Promise(r => setTimeout(r, 500))
    }
  }
  proc.kill()
  throw new Error("next start did not come up")
}

async function pool<T, R>(
  items: T[],
  size: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++
        results[i] = await fn(items[i])
      }
    }),
  )
  return results
}

// ── Checks ───────────────────────────────────────────────────────────────────

const baselinePage = (p: string) =>
  fs.readFileSync(path.join(BASELINE, "pages", p, "index.html"), "utf8")

async function checkUrls(base: string, urls: string[]) {
  section("URLs")
  const expected = [...urls.filter(u => !REMOVED.includes(u)), ...ADDED]
  const statuses = await pool(
    expected,
    8,
    async u =>
      [u, (await fetch(base + u, { redirect: "manual" })).status] as const,
  )
  const bad = statuses.filter(([, s]) => s !== 200)
  if (bad.length) bad.forEach(([u, s]) => fail(`${u} → ${s}`))
  else
    ok(
      `${expected.length} URLs return 200 (${urls.length} from the baseline, ${ADDED.length} new)`,
    )

  const probes: [string, number, string?][] = [
    ["/nota/reverse-interview/", 308, "/nota/reverse-interview"],
    ["/blog/pagina/1", 404],
    ["/blog/pagina/999", 404],
    ["/nota/does-not-exist", 404],
    ["/no/such/page", 404],
  ]
  for (const [u, status, location] of probes) {
    const res = await fetch(base + u, { redirect: "manual" })
    const loc = res.headers.get("location") ?? ""
    if (res.status !== status || (location && !loc.endsWith(location))) {
      fail(`${u} → ${res.status} ${loc} (expected ${status} ${location ?? ""})`)
    } else ok(`${u} → ${status}${location ? ` ${location}` : ""}`)
  }
}

async function checkPages(base: string, urls: string[]) {
  section("Page content (canonical <main>)")
  const pages = urls.filter(u => u !== "/rss.xml" && !u.startsWith("/blog"))
  let same = 0
  let pagerOnly = 0
  const expectedSeen: string[] = []
  await pool(pages, 8, async u => {
    const ours = content(await (await fetch(base + u)).text())
    const live = content(baselinePage(u))
    const a = tokens(live)
    const b = tokens(ours)
    if (a.join("\n") === b.join("\n")) return void same++
    if (
      tokens(without(live, isPager)).join("\n") ===
      tokens(without(ours, isPager)).join("\n")
    ) {
      return void pagerOnly++
    }
    if (EXPECTED[u]) return void expectedSeen.push(u)
    fail(`${u}\n      ${firstDiff(a, b)}`)
  })
  ok(`${same}/${pages.length} identical`)
  note(`${pagerOnly} differ only in previous/next links (same-date order, M2)`)
  for (const u of expectedSeen.sort()) note(`${u}: ${EXPECTED[u]}`)
}

async function checkLists(base: string, urls: string[]) {
  section("Blog list pages (entries, ignoring order and pagination)")
  const lists = urls.filter(u => u === "/blog" || u.startsWith("/blog/pagina/"))
  let listFailures = 0
  for (const u of lists) {
    const live = entries(content(baselinePage(u)))
    const ours = entries(content(await (await fetch(base + u)).text()))
    const problems: string[] = []
    if (live.size !== ours.size)
      problems.push(`${live.size} live entries vs ${ours.size}`)
    for (const [key, html] of live) {
      if (EXPECTED[key]) continue
      if (!ours.has(key)) problems.push(`missing ${key}`)
      else if (ours.get(key) !== html) problems.push(`changed ${key}`)
    }
    if (problems.length) {
      listFailures++
      fail(`${u}: ${problems.join("; ")}`)
    }
  }
  if (!listFailures) ok(`${lists.length} pages: same entries on each page`)
}

/** Feed items by GUID path. `duplicates` lists GUIDs that occur more than once. */
function feedItems(xml: string) {
  const items = new Map<string, Record<string, string>>()
  const duplicates = new Set<string>()
  for (const chunk of xml.split("<item>").slice(1)) {
    const field = (tag: string) =>
      chunk.match(
        new RegExp(
          `<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`,
        ),
      )?.[1] ?? ""
    const guid = field("guid").replace("https://leivajd.com", "")
    if (items.has(guid)) duplicates.add(guid)
    else {
      items.set(guid, {
        title: field("title"),
        link: field("link"),
        pubDate: field("pubDate"),
        description: field("description"),
        isPermaLink: chunk.match(/<guid isPermaLink="(\w+)"/)?.[1] ?? "",
      })
    }
  }
  return { items, duplicates }
}

async function checkFeed(base: string) {
  section("RSS feed")
  const { items: live, duplicates } = feedItems(
    fs.readFileSync(path.join(BASELINE, "rss.xml"), "utf8"),
  )
  const { items: ours, duplicates: ourDuplicates } = feedItems(
    await (await fetch(base + "/rss.xml")).text(),
  )
  if (ourDuplicates.size)
    fail(`duplicate GUIDs: ${[...ourDuplicates].join(", ")}`)
  for (const guid of duplicates) {
    note(
      `${guid}: duplicated in the live feed (old duplicate slug), not compared`,
    )
  }

  const gone = [...live.keys()].filter(g => !ours.has(g))
  const added = [...ours.keys()].filter(g => !live.has(g))
  const sameSet = (a: string[], b: string[]) =>
    a.sort().join() === [...b].sort().join()
  if (sameSet(gone, FEED_REMOVED) && sameSet(added, FEED_ADDED)) {
    ok(
      `${ours.size} items; GUIDs match except the expected ${FEED_REMOVED.length} removed / ${FEED_ADDED.length} added`,
    )
  } else
    fail(
      `GUID changes: removed ${JSON.stringify(gone)}, added ${JSON.stringify(added)}`,
    )

  let descriptionDiffs = 0
  for (const [guid, item] of ours) {
    const old = duplicates.has(guid) ? undefined : live.get(guid)
    if (item.isPermaLink !== "false")
      fail(`${guid}: guid isPermaLink="${item.isPermaLink}"`)
    if (!old) continue
    for (const f of ["title", "link", "pubDate"] as const) {
      if (item[f] !== old[f]) fail(`${guid}: ${f} "${old[f]}" → "${item[f]}"`)
    }
    if (item.description !== old.description) descriptionDiffs++
  }
  if (descriptionDiffs > MAX_DESCRIPTION_DIFFS) {
    fail(
      `${descriptionDiffs} descriptions differ (expected at most ${MAX_DESCRIPTION_DIFFS})`,
    )
  } else
    ok(
      `titles, links and dates identical; ${descriptionDiffs} descriptions differ (whitespace, M2)`,
    )
}

async function checkMicroformats(base: string) {
  section("Microformats (mf2)")
  const pages = [
    "/",
    "/blog",
    "/nota/reverse-interview",
    "/note/grokking-11-28",
    "/recordar/12-lessons-steve-jobs-taught-guy-kawasaki",
  ]
  const strip = (v: unknown): unknown =>
    Array.isArray(v)
      ? v.map(strip)
      : v && typeof v === "object"
        ? Object.fromEntries(
            Object.entries(v)
              .filter(([k]) => k !== "html" && k !== "rels" && k !== "rel-urls")
              .map(([k, x]) => [k, k === "photo" ? "PHOTO" : strip(x)]),
          )
        : typeof v === "string"
          ? v.replace(/\s+/g, " ").trim()
          : v
  for (const u of pages) {
    const opts = { baseUrl: "https://leivajd.com" + u }
    const live = strip(mf2(baselinePage(u), opts))
    const ours = strip(mf2(await (await fetch(base + u)).text(), opts))
    const types = (ours as { items: { type: string[] }[] }).items
      .map(i => i.type.join(","))
      .join(" ")
    if (JSON.stringify(live) === JSON.stringify(ours))
      ok(`${u}: identical (${types})`)
    else if (EXPECTED[u]) note(`${u}: differs, expected — ${EXPECTED[u]}`)
    else fail(`${u}: mf2 output differs`)
  }
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  if (!fs.existsSync(path.join(BASELINE, "urls.txt"))) {
    throw new Error(
      "baseline/ not found. It's a local crawl of the live site (PLAN.md, M0).",
    )
  }
  const urls = fs
    .readFileSync(path.join(BASELINE, "urls.txt"), "utf8")
    .trim()
    .split("\n")
  const { base, proc } = await startServer()
  console.log(`Verifying ${base} against baseline/`)
  try {
    await checkUrls(base, urls)
    await checkPages(base, urls)
    await checkLists(base, urls)
    await checkFeed(base)
    await checkMicroformats(base)
  } finally {
    proc?.kill()
  }
  console.log(
    failures
      ? `\n✗ ${failures} unexpected difference(s)`
      : "\n✓ No unexpected differences",
  )
  process.exitCode = failures ? 1 : 0
}

main().catch(err => {
  console.error(err.message)
  process.exitCode = 1
})
