import Link from "next/link"
import type { Post } from "@/lib/posts"
import styles from "@/styles/post-link.module.css"
import PostDate from "./PostDate"

// A "recordar" (bookmark) post in a list: the title links to the bookmarked
// resource, the date to the post's own page.
export default function PostLink({ post }: { post: Post }) {
  return (
    <>
      <h3 className="p-name">
        {post.externalUrl ? (
          <a
            className={`u-bookmark-of h-cite ${styles.external}`}
            href={post.externalUrl}
          >
            {post.title}
          </a>
        ) : (
          <Link href={post.slug}>{post.title}</Link>
        )}
      </h3>
      <div className={styles.metadata}>
        <Link
          href={post.slug}
          className={`u-url ${styles.permalink}`}
          rel="bookmark"
        >
          <PostDate date={post.date} />
        </Link>
      </div>
      <div
        className={`e-content ${styles.content}`}
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
    </>
  )
}
