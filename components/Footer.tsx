import styles from "@/styles/footer.module.css"
import HappyDay from "./HappyDay"

export default function Footer() {
  return (
    <footer className={styles.wrap}>
      <p className={styles.copy}>
        Desarrollo y contenido por José David Leiva{" "}
        <span className={styles.date}>
          Si encontras un error, te agradezco el{" "}
          <a href="https://github.com/jleiva/leivajd.com/issues">reporte</a>.
        </span>
        <span className={styles.date}>
          2012 - {new Date().getFullYear()} /{" "}
          {/* Plain <a>: the feed is a route handler, not a page. */}
          <a href="/rss.xml">
            <strong>RSS</strong>
          </a>
        </span>
      </p>

      <HappyDay className={styles.hey} />
    </footer>
  )
}
