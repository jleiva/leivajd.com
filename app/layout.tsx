import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "leivajd.com",
  description:
    "leivajd.com es el website de José Leiva, un web developer que vive en San José, Costa Rica.",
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
