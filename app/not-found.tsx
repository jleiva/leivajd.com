import type { Metadata } from "next"
import SiteChrome from "@/components/SiteChrome"
import { pageMetadata } from "@/lib/metadata"

export const metadata: Metadata = pageMetadata({ title: "404: Not found" })

export default function NotFound() {
  return (
    <SiteChrome>
      <h1>NOT FOUND</h1>
      <p>You just hit a route that doesn&#39;t exist... the sadness.</p>
    </SiteChrome>
  )
}
