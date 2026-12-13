import type { Metadata } from "next"
import Link from "next/link"
import { Fragment } from "react"
import { notFound } from "next/navigation"
import Pagination from "@/components/Pagination"
import PostDate from "@/components/PostDate"
import PostPhotos from "@/components/PostPhotos"
import { pageMetadata } from "@/lib/metadata"
import { getAdjacentPosts, getAllPosts, getPostBySlug } from "@/lib/posts"
import { site } from "@/lib/site"
import styles from "@/styles/blog-post.module.css"
import linkStyles from "@/styles/post-link.module.css"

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
  // Untitled notes keep the site's default title (the Gatsby site left it empty).
  const photo = post.photos?.[0]
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    image: photo && {
      url: `${site.url}${photo.src}`,
      width: photo.width,
      height: photo.height,
      alt: photo.alt,
    },
  })
}

export default async function PostPage(props: PageProps<"/[type]/[slug]">) {
  const { type, slug } = await props.params
  const post = getPostBySlug(type, slug)
  if (!post) notFound()

  const { previous, next } = getAdjacentPosts(post.slug)
  // POSSE copies of the post, linked as u-syndication.
  const syndication: [string, string][] = []
  if (post.tweet) syndication.push(["Twitter", post.tweet])
  if (post.instagram) syndication.push(["Instagram", post.instagram])

  return (
    <>
      <div className={`h-entry ${styles.postWrap}`}>
        <span className={styles.category}>{post.type}</span>
        {post.runLog && (
          <span className={styles.sync}>
            <a href={post.runLog} className="u-syndication">
              {post.runLog}
            </a>
          </span>
        )}
        {post.title && (
          <h1 className={`p-name ${styles.postTitle}`}>
            {post.externalUrl ? (
              <a
                className={`u-bookmark-of h-cite ${linkStyles.external}`}
                href={post.externalUrl}
              >
                {post.title}
              </a>
            ) : (
              post.title
            )}
          </h1>
        )}
        {post.photos && <PostPhotos photos={post.photos} />}
        <div
          className={`e-content ${styles.post}`}
          dangerouslySetInnerHTML={{ __html: post.html }}
        />

        <div className={styles.syncWrap}>
          <p>
            Publicado el{" "}
            <Link className="u-url" href={post.slug}>
              <PostDate date={post.date} />
            </Link>{" "}
            por{" "}
            <Link className="p-author h-card" href="/">
              José Leiva
            </Link>
          </p>
          <p className={styles.meta}>
            {post.tags && post.tags.length > 0 && (
              <span>
                Tags:{" "}
                {post.tags.map((tag, i) => (
                  <Fragment key={tag}>
                    {i > 0 && ", "}
                    <span className="p-category">{tag}</span>
                  </Fragment>
                ))}
              </span>
            )}
            {syndication.length > 0 && (
              <span className={styles.sync}>
                También en{" "}
                {syndication.map(([name, url], i) => (
                  <Fragment key={url}>
                    {i > 0 && ", "}
                    <a href={url} className="u-syndication">
                      {name}
                    </a>
                  </Fragment>
                ))}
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
