import QueryProvider from "@/components/QueryProvider"
import type { Metadata } from "next"
import { ThemeProvider } from "next-themes"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import Script from "next/script"
import { Toaster } from "sonner"
import { cookies } from "next/headers"
import "./globals.css"
import { inter } from "./fonts"

export const metadata: Metadata = {
  metadataBase: new URL("https://db-exam.popovicmarko1343.workers.dev"),
  title: "DbExam",
  description: "Административен панел за DbExam.",
  keywords: ["DbExam", "mk"],
  authors: [{ name: "DbExam", url: "https://db-exam.popovicmarko1343.workers.dev" }],
  creator: "DbExam",
  openGraph: {
    type: "website",
    locale: "mk_MK",
    url: "https://db-exam.popovicmarko1343.workers.dev",
    title: "DbExam",
    description: "Административен панел за DbExam.",
    siteName: "DbExam",
  },
  twitter: {
    card: "summary_large_image",
    title: "DbExam",
    description: "Административен панел за DbExam.",
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.ico", shortcut: "/favicon.ico" },
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const cookieStore = await cookies()
  const serverTheme = cookieStore.get("theme")?.value || "system"
  return (
    <html lang="mk" suppressHydrationWarning className={inter.variable}>
      <head>
        <Script id="name-polyfill" strategy="beforeInteractive">
          {`window.__name = window.__name || function(fn) { return fn; };`}
        </Script>
      </head>
      <body
        className="min-h-screen overflow-y-hidden antialiased selection:bg-primary-100 selection:text-primary-800 bg-white dark:bg-gray-950"
        style={{ fontFamily: "var(--font-inter), Inter, system-ui, sans-serif" }}
        suppressHydrationWarning
      >
        <div>
          <ThemeProvider defaultTheme={serverTheme} attribute="class">
            <Toaster
            position="bottom-center"
            richColors
            expand
            toastOptions={{
              classNames: {
                toast: "app-toast",
                title: "app-toast-title",
                description: "app-toast-description",
                error: "app-toast-error",
              },
            }}
          />
          <QueryProvider>
              <NuqsAdapter>
                {children}
              </NuqsAdapter>
            </QueryProvider>
          </ThemeProvider>
        </div>
      </body>
    </html>
  )
}
