import Link from "next/link"
import type { Post } from "@/lib/posts"
import styles from "@/styles/post-photo.module.css"
import PostDate from "./PostDate"
import PostPhotos from "./PostPhotos"

// A "foto" in a list: the first photo, the date linking to the post's page
// (with a link to the rest of the photos, if any), and the caption.
export default function PostPhoto({ post }: { post: Post }) {
  const [first, ...rest] = post.photos ?? []
  return (
    <>
      {post.title && (
        <h3 className={`p-name ${styles.title}`}>
          <Link href={post.slug}>{post.title}</Link>
        </h3>
      )}
      {first && <PostPhotos photos={[first]} lazy />}
      <div className={styles.metadata}>
        <Link href={post.slug} className="u-url" rel="bookmark">
          <PostDate date={post.date} />
        </Link>
        {rest.length > 0 && (
          <>
            {" "}
            /{" "}
            <Link href={post.slug}>
              +{rest.length} {rest.length === 1 ? "foto" : "fotos"}
            </Link>
          </>
        )}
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
