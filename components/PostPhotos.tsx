import type { Photo } from "@/lib/posts"
import styles from "@/styles/post-photo.module.css"

// The photos of a "foto" post. Plain <img>: the files are already optimized
// (scripts/photo.mts), and u-photo must point at the real JPEG, not at an
// image-optimizer URL.
export default function PostPhotos({
  photos,
  lazy = false,
}: {
  photos: Photo[]
  lazy?: boolean
}) {
  return (
    <div className={styles.photos}>
      {photos.map(photo => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={photo.src}
          className={`u-photo ${styles.photo}`}
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading={lazy ? "lazy" : undefined}
          decoding="async"
        />
      ))}
    </div>
  )
}
