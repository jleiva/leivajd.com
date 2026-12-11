import type { Metadata } from "next"
import BlogList, { BLOG_DESCRIPTION } from "@/components/BlogList"
import { pageMetadata } from "@/lib/metadata"
import { getPostPage } from "@/lib/posts"

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description: BLOG_DESCRIPTION,
})

export default function BlogPage() {
  return <BlogList {...getPostPage(1)!} />
}
