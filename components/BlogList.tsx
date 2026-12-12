import type { PostPage } from "@/lib/posts"
import styles from "@/styles/home.module.css"
import Pagination from "./Pagination"
import PostEntry from "./PostEntry"

const pageHref = (n: number) => (n === 1 ? "/blog" : `/blog/pagina/${n}`)

// /blog and /blog/pagina/[n].
export default function BlogList({ posts, currentPage, numPages }: PostPage) {
  return (
    <>
      <div className="h-feed">
        <div className={styles.block}>
          <h1 className="p-name">Document your stuff</h1>
          <p className="p-summary">
            Este espacio es un reflejo{" "}
            <a href="https://indieweb.org/principles">del principio</a>{" "}
            <em>Document your stuff</em> de{" "}
            <a href="https://indieweb.org/">IndieWeb</a>; un espacio que me
            sirve para documentar y darle seguimiento a lo que voy aprendiendo.
            Aquí vas a encontrar notas sobre front-end, enfocado en HTML, CSS y
            accesibilidad, entre otras cosas; te podés suscribir al{" "}
            <a href="/rss.xml">
              <strong>RSS feed</strong>
            </a>
            .
          </p>
        </div>

        <div className={styles.feedWrap}>
          {posts.map(post => (
            <PostEntry key={post.slug} post={post} />
          ))}
        </div>
      </div>

      {/* prev = newer page, next = older page, as in the Gatsby site. */}
      <Pagination
        prev={
          currentPage > 1
            ? { href: pageHref(currentPage - 1), label: "← Reciente" }
            : undefined
        }
        next={
          currentPage < numPages
            ? { href: pageHref(currentPage + 1), label: "Anterior →" }
            : undefined
        }
      />
    </>
  )
}

export const BLOG_DESCRIPTION =
  "Notas sobre front-end de José Leiva, un web developer que vive en San José, Costa Rica."
