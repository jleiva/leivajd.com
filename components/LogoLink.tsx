"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

// Link to the home page, marked aria-current on the home page itself, as
// Gatsby's <Link> did.
export default function LogoLink({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const isHome = usePathname() === "/"
  return (
    <Link
      href="/"
      className={className}
      aria-current={isHome ? "page" : undefined}
    >
      {children}
    </Link>
  )
}
