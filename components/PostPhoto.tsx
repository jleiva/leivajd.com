import Link from "next/link"
import type { Post } from "@/lib/posts"
import styles from "@/styles/post-photo.module.css"
import PostDate from "./PostDate"
import PostPhotos from "./PostPhotos"

// A "foto" in a list: the photos, the date linking to the post's page, and
// the caption.
export default function PostPhoto({ post }: { post: Post }) {
  return (
    <>
      {post.title && (
        <h3 className={`p-name ${styles.title}`}>
          <Link href={post.slug}>{post.title}</Link>
        </h3>
      )}
      <PostPhotos photos={post.photos ?? []} lazy />
      <div className={styles.metadata}>
        <Link href={post.slug} className="u-url" rel="bookmark">
          <PostDate date={post.date} />
        </Link>
        {post.instagram && (
          <>
            {" "}
            / también en{" "}
            <a href={post.instagram} className="u-syndication">
              Instagram
            </a>
          </>
        )}
      </div>
      <div
        className={`e-content ${styles.caption}`}
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
    </>
  )
}
