import type { Root } from "hast"
import rehypeRaw from "rehype-raw"
import rehypeStringify from "rehype-stringify"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"
import { SKIP, visit } from "unist-util-visit"

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeStringify)

export function renderMarkdown(markdown: string): {
  html: string
  excerpt: string
} {
  const hast = processor.runSync(processor.parse(markdown)) as Root
  return { html: processor.stringify(hast), excerpt: excerptFrom(hast) }
}

const EXCERPT_LENGTH = 140
const SKIP_TAGS = new Set(["pre", "script", "style"])

// Matches the excerpts the Gatsby site produced (RSS descriptions and meta
// descriptions): the page's visible text with whitespace collapsed, pruned at a
// word boundary with "…".
function excerptFrom(tree: Root): string {
  const parts: string[] = []
  visit(tree, node => {
    // Code blocks, scripts and styles don't count as visible text.
    if (node.type === "element" && SKIP_TAGS.has(node.tagName)) return SKIP
    if (node.type === "text") parts.push(node.value)
  })
  const text = parts.join("").replace(/\s+/g, " ").trim()
  return prune(text, EXCERPT_LENGTH, "…")
}

// Port of underscore.string's prune(), which Gatsby uses for excerpts.
function prune(str: string, length: number, pruneStr: string): string {
  if (str.length <= length) return str

  const tmpl = (c: string) => (c.toUpperCase() !== c.toLowerCase() ? "A" : " ")
  let template = str.slice(0, length + 1).replace(/.(?=\W*\w*$)/g, tmpl)

  if (/\w\w/.test(template.slice(template.length - 2))) {
    template = template.replace(/\s*\S+$/, "")
  } else {
    template = template.slice(0, template.length - 1).trimEnd()
  }

  return (template + pruneStr).length > str.length
    ? str
    : str.slice(0, template.length) + pruneStr
}
