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
}: { title?: string; description?: string } = {}): Metadata {
  const socialTitle = title ?? site.title
  return {
    ...(title && { title }),
    description,
    openGraph: { title: socialTitle, description, type: "website" },
    twitter: {
      card: "summary",
      creator: site.author,
      title: socialTitle,
      description,
    },
  }
}
