import Footer from "@/components/Footer"
import Header from "@/components/Header"
import styles from "@/styles/layout.module.css"

// Shared chrome for every page except /work, which has its own layout.
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={styles.container}>
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  )
}
