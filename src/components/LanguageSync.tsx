"use client"

import { useEffect } from "react"

export function LanguageSync() {
  useEffect(() => {
    document.documentElement.lang = "mk"
  }, [])

  return null
}
