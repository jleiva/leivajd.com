/**
 * Creates a "foto" post from one or more original photos.
 *
 *   npm run photo -- <slug> <photo...> [--date YYYY-MM-DD] [--title "..."]
 *
 * Originals stay where they are. Each one is copied to
 * public/photos/<year>/<slug>[-n].jpg: rotated upright, resized to at most
 * 2048px on the long side, converted to sRGB JPEG, with all metadata (GPS,
 * camera, dates) removed. Then content/posts/<year>/<slug>.md is written with
 * empty alt text, which the build rejects until you fill it in.
 */
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { parseArgs } from "node:util"
import sharp from "sharp"

const MAX_SIZE = 2048
const QUALITY = 80
const ROOT = process.cwd()

function fail(message: string): never {
  console.error(`✖ ${message}`)
  process.exit(1)
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { date: { type: "string" }, title: { type: "string" } },
})
const [slug, ...inputs] = positionals

if (!slug || inputs.length === 0) {
  fail(
    'usage: npm run photo -- <slug> <photo...> [--date YYYY-MM-DD] [--title "..."]',
  )
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  fail(
    `slug must be lowercase words joined by dashes, e.g. "atardecer-liberia"`,
  )
}

// Today in the local time zone, as YYYY-MM-DD.
const date = values.date ?? new Date().toLocaleDateString("en-CA")
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("--date must be YYYY-MM-DD")
const year = date.slice(0, 4)

for (const input of inputs) {
  if (!fs.existsSync(input)) fail(`${input} doesn't exist`)
}

const mdFile = path.join(ROOT, "content", "posts", year, `${slug}.md`)
const srcs = inputs.map((_, i) =>
  inputs.length === 1
    ? `/photos/${year}/${slug}.jpg`
    : `/photos/${year}/${slug}-${i + 1}.jpg`,
)
for (const file of [
  mdFile,
  ...srcs.map(src => path.join(ROOT, "public", src)),
]) {
  if (fs.existsSync(file)) fail(`${path.relative(ROOT, file)} already exists`)
}

// sharp can't decode HEIC (HEVC); macOS's sips converts it first.
function readable(input: string, tmp: string): string {
  if (!/\.(heic|heif)$/i.test(input)) return input
  if (process.platform !== "darwin") fail(`${input}: HEIC needs macOS (sips)`)
  const out = path.join(tmp, `${path.basename(input)}.jpg`)
  execFileSync("sips", ["-s", "format", "jpeg", input, "--out", out], {
    stdio: "ignore",
  })
  return out
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "photo-"))
try {
  fs.mkdirSync(path.join(ROOT, "public", "photos", year), { recursive: true })
  for (const [i, input] of inputs.entries()) {
    const out = path.join(ROOT, "public", srcs[i])
    // sharp drops all metadata unless asked to keep it.
    const info = await sharp(readable(input, tmp))
      .rotate()
      .resize(MAX_SIZE, MAX_SIZE, { fit: "inside", withoutEnlargement: true })
      .toColourspace("srgb")
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toFile(out)
    const kb = Math.round(info.size / 1024)
    const originalKb = Math.round(fs.statSync(input).size / 1024)
    console.log(
      `✔ public${srcs[i]}  ${info.width}×${info.height}, ${kb} KB (original ${originalKb} KB)`,
    )
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}

const frontMatter = [
  "---",
  `path: "/${slug}"`,
  `date: "${date}"`,
  ...(values.title ? [`title: ${JSON.stringify(values.title)}`] : []),
  `type: "foto"`,
  "photos:",
  ...srcs.flatMap(src => [`  - src: "${src}"`, `    alt: ""`]),
  "tags: []",
  "---",
  "",
  "",
].join("\n")

fs.mkdirSync(path.dirname(mdFile), { recursive: true })
fs.writeFileSync(mdFile, frontMatter)
console.log(`✔ ${path.relative(ROOT, mdFile)}`)
console.log(
  "\nNext: write each photo's alt text and the caption, check it with `npm run dev`, then commit and push.",
)
