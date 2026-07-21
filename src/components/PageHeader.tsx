"use client"

import { useRouter } from "next/navigation"
import { RiArrowLeftSLine } from "@remixicon/react"

interface PageHeaderProps {
  title: string
  subtitle?: string
  showBackButton?: boolean
  /** When set, the back control navigates here instead of browser history. */
  backHref?: string
}

export function PageHeader({
  title,
  subtitle,
  showBackButton = true,
  backHref,
}: PageHeaderProps) {
  const router = useRouter()

  return (
    <div className="mb-4 flex items-start gap-3 sm:items-center sm:gap-4">
      {showBackButton && (
        <button
          type="button"
          onClick={() => (backHref ? router.push(backHref) : router.back())}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white transition-colors hover:border-gray-400 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600 dark:hover:bg-gray-800"
          aria-label="Назад"
        >
          <RiArrowLeftSLine className="h-4 w-4 text-gray-600 dark:text-gray-400" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}
