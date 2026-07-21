import { Inter } from "next/font/google"

export const inter = Inter({
  subsets: ["latin"],
  display: "optional",
  variable: "--font-inter",
  preload: false,
  fallback: ["system-ui", "arial"],
  adjustFontFallback: false,
})
