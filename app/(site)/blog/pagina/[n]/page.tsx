import type { Metadata } from "next"
import { notFound } from "next/navigation"
import BlogList, { blogMetadata } from "@/components/BlogList"
import { getNumPages, getPostPage } from "@/lib/posts"

// Pages 2..N. Page 1 is /blog; anything else is a 404.
export const dynamicParams = false

export function generateStaticParams() {
  return Array.from({ length: getNumPages() - 1 }, (_, i) => ({
    n: String(i + 2),
  }))
}

export const metadata: Metadata = { title: "Blog", ...blogMetadata }

export default async function BlogListPage(
  props: PageProps<"/blog/pagina/[n]">,
) {
  const { n } = await props.params
  const page = getPostPage(Number(n))
  if (!page) notFound()
  return <BlogList {...page} />
}
