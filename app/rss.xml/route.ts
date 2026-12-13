import fs from "node:fs"
import path from "node:path"
import { getAllPosts, type Post } from "@/lib/posts"
import { site } from "@/lib/site"

// Built once at build time (GET handlers are dynamic by default).
export const dynamic = "force-static"

// Same shape as gatsby-plugin-feed's output, so feed readers see the same
// items: link and guid are `${site.url}${slug}` with isPermaLink="false".
export function GET() {
  const items = getAllPosts()
    .map(post => {
      const url = `${site.url}${post.slug}`
      const photo = post.photos?.[0]
      return [
        "<item>",
        `<title>${cdata(post.title ?? "No title")}</title>`,
        `<description>${cdata(post.excerpt)}</description>`,
        `<link>${url}</link>`,
        `<guid isPermaLink="false">${url}</guid>`,
        `<pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>`,
        photo
          ? `<enclosure url="${site.url}${photo.src}" length="${fileSize(photo.src)}" type="image/jpeg"/>`
          : "",
        `<content:encoded>${escapeXml(photosHtml(post) + post.html)}</content:encoded>`,
        "</item>",
      ].join("")
    })
    .join("")

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<rss xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom" version="2.0">` +
    `<channel>` +
    `<title>${cdata(site.title)}</title>` +
    `<description>${cdata(site.description)}</description>` +
    `<link>${site.url}</link>` +
    `<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>` +
    `<generator>Next.js</generator>` +
    `<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>` +
    items +
    `</channel></rss>`

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  })
}

// Feed readers don't see the page, so photo posts carry their photos inline.
function photosHtml(post: Post): string {
  return (post.photos ?? [])
    .map(
      p =>
        `<p><img src="${site.url}${p.src}" alt="${escapeXml(p.alt)}" width="${p.width}" height="${p.height}"></p>`,
    )
    .join("")
}

function fileSize(src: string): number {
  return fs.statSync(path.join(process.cwd(), "public", src)).size
}

function cdata(text: string): string {
  return `<![CDATA[${text.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`
}

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}
