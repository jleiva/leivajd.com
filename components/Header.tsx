import Link from "next/link"
import { site } from "@/lib/site"
import styles from "@/styles/header.module.css"
import LogoLink from "./LogoLink"

export default function Header() {
  return (
    <header>
      <div className="brand">
        <nav className={styles.nav}>
          <LogoLink className={styles.logo}>{site.title}</LogoLink>
          <ul className={styles.list}>
            <li>
              <Link href="/blog">Blog</Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
