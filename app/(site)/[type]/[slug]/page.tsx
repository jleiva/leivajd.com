import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import Pagination from "@/components/Pagination"
import { getAdjacentPosts, getAllPosts, getPostBySlug } from "@/lib/posts"
import styles from "@/styles/blog-post.module.css"

// Only the posts listed below exist; any other /x/y is a 404.
export const dynamicParams = false

export function generateStaticParams() {
  return getAllPosts().map(p => ({ type: p.type, slug: p.path }))
}

export async function generateMetadata(
  props: PageProps<"/[type]/[slug]">,
): Promise<Metadata> {
  const { type, slug } = await props.params
  const post = getPostBySlug(type, slug)
  if (!post) return {}
  // Untitled notes keep the site's default title (the Gatsby site left it
  // empty). Passing `title: undefined` would remove it, so omit the key.
  return {
    ...(post.title && { title: post.title }),
    description: post.excerpt,
  }
}

export default async function PostPage(props: PageProps<"/[type]/[slug]">) {
  const { type, slug } = await props.params
  const post = getPostBySlug(type, slug)
  if (!post) notFound()

  const { previous, next } = getAdjacentPosts(post.slug)

  return (
    <>
      <div className={`h-entry ${styles.postWrap}`}>
        <span className={`p-category ${styles.category}`}>{post.type}</span>
        {post.runLog && (
          <span className={styles.sync}>
            <a href={post.runLog} className="u-syndication">
              {post.runLog}
            </a>
          </span>
        )}
        {post.title && (
          <h1 className={`p-name ${styles.postTitle}`}>{post.title}</h1>
        )}
        <div
          className={`e-content ${styles.post}`}
          dangerouslySetInnerHTML={{ __html: post.html }}
        />

        <div className={styles.syncWrap}>
          <p>
            Publicado el{" "}
            <time className="dt-published" dateTime={post.date}>
              {post.date}
            </time>{" "}
            por{" "}
            <Link className="p-author h-card" href="/">
              José Leiva
            </Link>
          </p>
          <p className={styles.meta}>
            {post.tags && post.tags.length > 0 && (
              <span>
                Tags: <span className="p-category">{post.tags.join(", ")}</span>
              </span>
            )}
            {post.tweet && (
              <span className={styles.sync}>
                También en{" "}
                <a href={post.tweet} className="u-syndication">
                  Twitter
                </a>
              </span>
            )}
          </p>
        </div>
      </div>

      <Pagination
        prev={previous && { href: previous.slug, label: "← Anterior" }}
        next={next && { href: next.slug, label: "Reciente →" }}
      />
    </>
  )
}
