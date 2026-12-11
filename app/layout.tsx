import type { Metadata, Viewport } from "next"
import { pageMetadata } from "@/lib/metadata"
import { site } from "@/lib/site"
import "@/styles/global.css"

export const metadata: Metadata = {
  ...pageMetadata(),
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.title}` },
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
}

export const viewport: Viewport = {
  themeColor: site.themeColor,
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
