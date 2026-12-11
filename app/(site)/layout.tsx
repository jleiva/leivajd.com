import SiteChrome from "@/components/SiteChrome"

// Shared chrome for every page except /work, which has its own layout.
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <SiteChrome>{children}</SiteChrome>
}
