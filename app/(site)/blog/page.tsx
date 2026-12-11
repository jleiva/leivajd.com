import type { Metadata } from "next"
import BlogList, { blogMetadata } from "@/components/BlogList"
import { getPostPage } from "@/lib/posts"

export const metadata: Metadata = { title: "Blog", ...blogMetadata }

export default function BlogPage() {
  return <BlogList {...getPostPage(1)!} />
}
