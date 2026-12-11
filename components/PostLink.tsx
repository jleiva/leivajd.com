import type { Post } from "@/lib/posts"
import styles from "@/styles/post-link.module.css"

// A "recordar" post in a list: the title links to the external resource.
export default function PostLink({ post }: { post: Post }) {
  return (
    <div className="e-content">
      <h3>
        <a
          className={`p-name u-bookmark-of h-cite ${styles.external}`}
          href={post.externalUrl}
        >
          {post.title}
        </a>
      </h3>
      <div className={styles.metadata}>
        <time className="dt-published" dateTime={post.date}>
          {post.date}
        </time>
      </div>
      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
    </div>
  )
}
