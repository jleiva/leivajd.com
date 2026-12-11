import type { Post } from "@/lib/posts"
import styles from "@/styles/home.module.css"
import PostArticle from "./PostArticle"
import PostLink from "./PostLink"
import PostNote from "./PostNote"

// One h-entry in the home page and blog list feeds.
export default function PostEntry({ post }: { post: Post }) {
  const isNote = post.type === "note"
  return (
    <div className={`h-entry hentry ${isNote ? styles.note : styles.post}`}>
      {post.type === "recordar" ? (
        <PostLink post={post} />
      ) : isNote ? (
        <PostNote post={post} />
      ) : (
        <PostArticle post={post} />
      )}
    </div>
  )
}
