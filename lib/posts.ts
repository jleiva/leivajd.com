import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { jpegSize } from "./jpeg"
import { renderMarkdown } from "./markdown"
import { site } from "./site"

const POSTS_DIR = path.join(process.cwd(), "content", "posts")
const PUBLIC_DIR = path.join(process.cwd(), "public")

export const POST_TYPES = ["recordar", "nota", "note", "foto"] as const
export type PostType = (typeof POST_TYPES)[number]

export interface Photo {
  /** Path under public/, e.g. "/photos/2026/slug.jpg". */
  src: string
  alt: string
  /** Read from the JPEG at build time. */
  width: number
  height: number
}

export interface Post {
  /** `/${type}${path}`, the post's URL path. */
  slug: string
  type: PostType
  /** The last URL segment, without the leading slash. */
  path: string
  /** The raw "YYYY-MM-DD" string; <PostDate> formats it for display, in UTC. */
  date: string
  title?: string
  tags?: string[]
  externalUrl?: string
  tweet?: string
  runLog?: string
  /** Only on "foto" posts, which always have at least one. */
  photos?: Photo[]
  /** The POSSE copy on Instagram. */
  instagram?: string
  html: string
  excerpt: string
  /** Source file, relative to the repo root. */
  file: string
}

export interface PostPage {
  posts: Post[]
  currentPage: number
  numPages: number
}

let cache: Post[] | undefined

/** All published posts (drafts excluded), newest first. */
export function getAllPosts(): Post[] {
  cache ??= loadPosts()
  return cache
}

export function getPostBySlug(
  type: string,
  slugPath: string,
): Post | undefined {
  return getAllPosts().find(p => p.type === type && p.path === slugPath)
}

/** `previous` is the older post, `next` the newer one, as in the Gatsby site. */
export function getAdjacentPosts(slug: string): {
  previous?: Post
  next?: Post
} {
  const posts = getAllPosts()
  const i = posts.findIndex(p => p.slug === slug)
  if (i === -1) return {}
  return { previous: posts[i + 1], next: posts[i - 1] }
}

export function getNumPages(): number {
  return Math.ceil(getAllPosts().length / site.postsPerPage)
}

/** 1-based page of the blog list. */
export function getPostPage(page: number): PostPage | undefined {
  const numPages = getNumPages()
  if (!Number.isInteger(page) || page < 1 || page > numPages) return undefined
  const start = (page - 1) * site.postsPerPage
  return {
    posts: getAllPosts().slice(start, start + site.postsPerPage),
    currentPage: page,
    numPages,
  }
}

function loadPosts(): Post[] {
  const files = listMarkdownFiles(POSTS_DIR)
  const posts: Post[] = []
  const errors: string[] = []

  for (const abs of files) {
    const file = path.relative(process.cwd(), abs)
    const { data, content } = matter(fs.readFileSync(abs, "utf8"))
    const problems = validate(data)
    const photos = problems.length ? undefined : loadPhotos(data, problems)
    if (problems.length) {
      errors.push(`${file}: ${problems.join("; ")}`)
      continue
    }
    if (data.isDraft === true) continue

    const { html, excerpt } = renderMarkdown(content)
    posts.push({
      slug: `/${data.type}${data.path}`,
      type: data.type,
      path: data.path.slice(1),
      date: data.date,
      title: data.title,
      tags: data.tags,
      externalUrl: data.externalUrl,
      tweet: data.tweet,
      runLog: data.runLog,
      photos,
      instagram: data.instagram,
      html,
      excerpt,
      file,
    })
  }

  const seen = new Map<string, string>()
  for (const p of posts) {
    const other = seen.get(p.slug)
    if (other)
      errors.push(`${p.file}: duplicate slug ${p.slug} (also ${other})`)
    seen.set(p.slug, p.file)
  }

  if (errors.length) {
    throw new Error(`Invalid posts:\n  ${errors.join("\n  ")}`)
  }

  // Newest first. Ties keep a stable order by file path.
  return posts.sort(
    (a, b) => b.date.localeCompare(a.date) || a.file.localeCompare(b.file),
  )
}

function validate(data: Record<string, unknown>): string[] {
  const problems: string[] = []
  const optionalStrings = [
    "title",
    "externalUrl",
    "tweet",
    "runLog",
    "instagram",
  ]

  if (!POST_TYPES.includes(data.type as PostType)) {
    problems.push(`type must be one of ${POST_TYPES.join(", ")}`)
  }
  if (typeof data.path !== "string" || !/^\/[^/\s]+$/.test(data.path)) {
    problems.push(`path must look like "/some-slug"`)
  }
  if (typeof data.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    problems.push(`date must be a quoted "YYYY-MM-DD" string`)
  }
  for (const key of optionalStrings) {
    if (data[key] !== undefined && typeof data[key] !== "string") {
      problems.push(`${key} must be a string`)
    }
  }
  if (
    data.tags !== undefined &&
    !(Array.isArray(data.tags) && data.tags.every(t => typeof t === "string"))
  ) {
    problems.push("tags must be a list of strings")
  }
  if (
    typeof data.instagram === "string" &&
    !data.instagram.startsWith("https://www.instagram.com/")
  ) {
    problems.push(`instagram must start with "https://www.instagram.com/"`)
  }
  if (data.type === "foto") {
    if (!Array.isArray(data.photos) || data.photos.length === 0) {
      problems.push("a foto post needs a list of photos")
    }
  } else if (data.photos !== undefined) {
    problems.push(`photos are only allowed on "foto" posts`)
  }
  if (data.isDraft !== undefined && typeof data.isDraft !== "boolean") {
    problems.push("isDraft must be true or false")
  }
  return problems
}

// Each photo must be a JPEG under public/photos/ with alt text; its size is
// read from the file so the front matter can't drift from it.
function loadPhotos(
  data: Record<string, unknown>,
  problems: string[],
): Photo[] | undefined {
  if (!Array.isArray(data.photos)) return undefined
  const photos: Photo[] = []
  data.photos.forEach((p: Record<string, unknown>, i: number) => {
    const where = `photos[${i}]`
    if (typeof p?.src !== "string" || !/^\/photos\/[^\s]+\.jpg$/.test(p.src)) {
      problems.push(`${where}.src must look like "/photos/2026/slug.jpg"`)
      return
    }
    if (typeof p.alt !== "string" || p.alt.trim() === "") {
      problems.push(`${where}.alt is required: describe the photo`)
    }
    const file = path.join(PUBLIC_DIR, p.src)
    if (!fs.existsSync(file)) {
      problems.push(`${where}.src: public${p.src} doesn't exist`)
      return
    }
    const size = jpegSize(file)
    if (!size) {
      problems.push(`${where}.src: public${p.src} isn't a JPEG`)
      return
    }
    photos.push({ src: p.src, alt: String(p.alt), ...size })
  })
  return photos
}

function listMarkdownFiles(dir: string): string[] {
  return fs
    .readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter(e => e.isFile() && e.name.endsWith(".md"))
    .map(e => path.join(e.parentPath, e.name))
    .sort()
}
