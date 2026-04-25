import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/shared/theme-provider"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { AIAssistant } from "@/components/shared/ai-assistant"
import { Toaster } from "sonner"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "DevLaunch — Free Platform for Developer Careers",
    template: "%s | DevLaunch",
  },
  description:
    "The all-in-one platform for developer careers. Find internships, win hackathons, contribute to open source, build your resume & portfolio — all in one place.",
  keywords: [
    "developer internships",
    "hackathons",
    "GSoC",
    "open source programs",
    "resume builder",
    "ATS score",
    "developer portfolio",
    "coding roadmaps",
    "tech jobs India",
  ],
  authors: [{ name: "Shivam Pal, Founder - DevLaunch" }],
  creator: "Shivam Pal",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: process.env.NEXT_PUBLIC_APP_URL ?? "https://devlaunch.io",
    siteName: "DevLaunch",
    title: "DevLaunch — Free Platform for Developer Careers",
    description:
      "Find internships, win hackathons, contribute to open source, build your resume & portfolio.",
  },
  twitter: {
    card: "summary_large_image",
    title: "DevLaunch — Free Platform for Developer Careers",
    description:
      "Find internships, win hackathons, contribute to open source, build your resume & portfolio.",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "var(--card)",
                border: "1px solid var(--border)",
                color: "var(--foreground)",
              },
            }}
          />
          <AIAssistant />
        </ThemeProvider>
      </body>
    </html>
  )
}
