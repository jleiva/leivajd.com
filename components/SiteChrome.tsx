import styles from "@/styles/layout.module.css"
import Footer from "./Footer"
import Header from "./Header"

// Container, header and footer around every page except /work. Used by the
// (site) layout and by the root not-found page, which sits outside that group.
export default function SiteChrome({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className={styles.container}>
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  )
}
