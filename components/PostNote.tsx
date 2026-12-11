import Link from "next/link"
import type { Post } from "@/lib/posts"
import styles from "@/styles/post-note.module.css"

// A "note" in a list: no title, the date links to the note's page.
export default function PostNote({ post }: { post: Post }) {
  return (
    <>
      <div className={styles.metadata}>
        <p>
          Publicado el{" "}
          <Link href={post.slug} className="u-url" rel="bookmark">
            <time className="dt-published" dateTime={post.date}>
              {post.date}
            </time>
          </Link>{" "}
          {post.tweet && (
            <span className={styles.sync}>
              en{" "}
              <a href={post.tweet} className="u-syndication">
                Twitter
              </a>
            </span>
          )}
          {post.runLog && (
            <span className={styles.sync}>
              / <a href={post.runLog}>Strava</a>
            </span>
          )}
        </p>
      </div>
      <div
        className={`e-content ${styles.content}`}
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
      <footer>
        <Link className={`h-card u-url ${styles.hide}`} href="/">
          <span className="p-name">José Leiva</span>
        </Link>
      </footer>
    </>
  )
}
