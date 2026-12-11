import type { Metadata } from "next"
import Link from "next/link"
import PostEntry from "@/components/PostEntry"
import headshot from "@/images/headshot.jpg"
import { pageMetadata } from "@/lib/metadata"
import { getAllPosts } from "@/lib/posts"
import styles from "@/styles/home.module.css"

export const metadata: Metadata = pageMetadata({ title: "Inicio" })

const ELSEWHERE = [
  ["https://twitter.com/leivajd", "twitter.com/leivajd"],
  ["https://github.com/jleiva", "github.com/jleiva"],
  ["https://www.drupal.org/user/634642", "drupal.org/user/634642"],
  ["https://cr.linkedin.com/in/leivajd", "linkedin.com/in/leivajd"],
  ["https://www.instagram.com/leivajd/", "instagram.com/leivajd/"],
]

const WEBRING = "https://xn--sr8hvo.ws/%F0%9F%98%9C%F0%9F%8F%AE%F0%9F%92%86"

export default function Home() {
  const latest = getAllPosts().slice(0, 5)

  return (
    <>
      <aside className={`${styles.block} h-card`}>
        <p className={styles.intro}>
          {/* 400×400, 13 KB: a plain <img> is enough. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={headshot.src}
            className={`u-photo ${styles.headshot}`}
            alt=""
          />
          ¡Hey!{" "}
          <a href="https://leivajd.com/" className="u-url u-uid">
            Esta
          </a>{" "}
          es la casa <em>online</em> de{" "}
          <span className="p-name">José Leiva</span>, un{" "}
          <span className="p-job-title">web developer</span> que vive en{" "}
          <span className="p-region">Liberia</span>,{" "}
          <span className="p-country-name">Costa Rica</span>.{" "}
          <span className="p-note">
            Actualmente trabajo para{" "}
            <a href="https://www.reach.security/">Reach Security</a> como full
            snack developer. Me gusta cocinar, leer y escuchar podcasts.
          </span>
        </p>

        <h2>En otras partes</h2>

        <ul className={styles.items}>
          {ELSEWHERE.map(([href, label]) => (
            <li key={href}>
              <a href={href} className="u-url" rel="me">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </aside>

      <div className={`h-feed hfeed ${styles.feedWrap}`}>
        <div className={styles.block}>
          <h2 className="p-name">
            Del <Link href="/blog">blog</Link>
          </h2>
          <p className="p-summary">
            Algunas notas y links que voy recopilando; te podés suscribir al{" "}
            <a href="/rss.xml">
              <strong>RSS feed</strong>
            </a>
            .
          </p>
        </div>

        {latest.map(post => (
          <PostEntry key={post.slug} post={post} />
        ))}

        <div className={styles.ring}>
          <a href={`${WEBRING}/previous`}>←</a>
          <small>An IndieWeb Webring 🕸💍</small>
          <a href={`${WEBRING}/next`}>→</a>
        </div>
      </div>
    </>
  )
}
