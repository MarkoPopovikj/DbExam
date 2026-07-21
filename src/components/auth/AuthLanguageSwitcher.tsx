"use client"

import { RiTranslate2 } from "@remixicon/react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"


export function AuthLanguageSwitcher() {
  const language = "mk"
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const nextLanguage: AppLanguage = language === "mk" ? "en" : "mk"
  const currentLabel = mounted ? language.toUpperCase() : "MK"

  return (
    <button
      type="button"
      onClick={() => {
        setLanguage(nextLanguage)
        router.refresh()
      }}
      className="inline-flex size-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200 dark:hover:bg-gray-900"
      aria-label={`Switch language to ${nextLanguage.toUpperCase()}`}
      suppressHydrationWarning
    >
      <span className="relative flex items-center justify-center">
        <RiTranslate2 className="size-4" aria-hidden="true" />
        <span className="absolute -bottom-3 text-[9px] font-semibold tracking-[0.12em]">
          {currentLabel}
        </span>
      </span>
    </button>
  )
}
