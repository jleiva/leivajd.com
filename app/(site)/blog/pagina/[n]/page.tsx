import type { Metadata } from "next"
import { notFound } from "next/navigation"
import BlogList, { BLOG_DESCRIPTION } from "@/components/BlogList"
import { pageMetadata } from "@/lib/metadata"
import { getNumPages, getPostPage } from "@/lib/posts"

// Pages 2..N. Page 1 is /blog; anything else is a 404.
export const dynamicParams = false

export function generateStaticParams() {
  return Array.from({ length: getNumPages() - 1 }, (_, i) => ({
    n: String(i + 2),
  }))
}

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description: BLOG_DESCRIPTION,
})

export default async function BlogListPage(
  props: PageProps<"/blog/pagina/[n]">,
) {
  const { n } = await props.params
  const page = getPostPage(Number(n))
  if (!page) notFound()
  return <BlogList {...page} />
}
