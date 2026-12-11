import Link from "next/link"
import styles from "@/styles/pagination.module.css"

export interface PageLink {
  href: string
  label: string
}

// "prev" and "next" are the rel values: on post pages prev is the older post,
// on list pages prev is the newer page. Each link is its own <li>.
export default function Pagination({
  prev,
  next,
}: {
  prev?: PageLink
  next?: PageLink
}) {
  if (!prev && !next) return null
  return (
    <ul className={styles.pager}>
      {prev && (
        <li>
          <Link href={prev.href} rel="prev">
            {prev.label}
          </Link>
        </li>
      )}
      {next && (
        <li>
          <Link href={next.href} rel="next">
            {next.label}
          </Link>
        </li>
      )}
    </ul>
  )
}
