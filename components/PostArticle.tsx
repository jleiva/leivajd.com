import Link from "next/link"
import type { Post } from "@/lib/posts"
import styles from "@/styles/home.module.css"
import PostDate from "./PostDate"

// A "nota" (or any other type) in a list: title linking to the post, full text.
export default function PostArticle({ post }: { post: Post }) {
  return (
    <>
      <h3 className={`p-name ${styles.postTitle}`}>
        <Link href={post.slug} className="u-url" rel="bookmark">
          {post.title}
        </Link>
      </h3>
      <div className={styles.metadata}>
        <PostDate date={post.date} />
      </div>
      <div
        className={`e-content ${styles.article}`}
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
    </>
  )
}
