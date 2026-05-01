import { Geist_Mono } from "next/font/google"

import "./globals.css"

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={fontMono.variable}
    >
      <body className="bg-[#050505] text-[#c8e0e0]">{children}</body>
    </html>
  )
}
