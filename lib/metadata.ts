import type { Metadata } from "next"
import { site } from "./site"

/**
 * Title, description, Open Graph and Twitter tags for a page, as the Gatsby
 * SEO component produced them. Next.js doesn't merge nested `openGraph` /
 * `twitter` objects, so every page builds the full set here.
 *
 * Without a title the page keeps the root layout's default ("leivajd.com");
 * passing `title: undefined` would remove it, so the key is omitted.
 */
export function pageMetadata({
  title,
  description = site.description,
  image,
}: {
  title?: string
  description?: string
  /** Absolute URL; a photo post's first photo. */
  image?: { url: string; width: number; height: number; alt: string }
} = {}): Metadata {
  const socialTitle = title ?? site.title
  return {
    ...(title && { title }),
    description,
    openGraph: {
      title: socialTitle,
      description,
      type: "website",
      ...(image && { images: [image] }),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      ...(image && { images: [{ url: image.url, alt: image.alt }] }),
      creator: site.author,
      title: socialTitle,
      description,
    },
  }
}
