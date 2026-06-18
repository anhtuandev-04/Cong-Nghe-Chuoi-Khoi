import type React from "react"
import type { ReactNode } from "react";
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Web3Provider } from "@/lib/web3/context"
import { Header } from "@/components/layout/header"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "RecruitChain - Blockchain Recruitment System",
  description: "Decentralized recruitment and CV verification platform powered by blockchain technology",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark mdl-js">
      <body className={`font-sans antialiased`}>
        <Web3Provider>
          <div className="relative min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">{children}</main>
          </div>
        </Web3Provider>
        <Analytics />
      </body>
    </html>
  )
}
