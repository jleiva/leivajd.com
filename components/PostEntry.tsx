import Link from "next/link"
import type { Post } from "@/lib/posts"
import styles from "@/styles/home.module.css"
import PostArticle from "./PostArticle"
import PostLink from "./PostLink"
import PostNote from "./PostNote"
import PostPhoto from "./PostPhoto"

// One h-entry in the home page and blog list feeds.
export default function PostEntry({ post }: { post: Post }) {
  const isNote = post.type === "note"
  return (
    <div className={`h-entry ${isNote ? styles.note : styles.post}`}>
      {post.type === "recordar" ? (
        <PostLink post={post} />
      ) : post.type === "foto" ? (
        <PostPhoto post={post} />
      ) : isNote ? (
        <PostNote post={post} />
      ) : (
        <PostArticle post={post} />
      )}
      {/* Invisible author, so every entry in a feed has one (IndieWeb authorship). */}
      <Link className="p-author h-card" href="/" prefetch={false} hidden>
        José Leiva
      </Link>
    </div>
  )
}
