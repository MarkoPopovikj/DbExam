"use client"

import { useLinkStatus } from "next/link"

export default function LoadingIndicator() {
  const { pending } = useLinkStatus()

  if (!pending) return null

  return (
    <div
      role="status"
      aria-label="Loading"
      className="ml-auto h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-primary-600 dark:border-gray-600 dark:border-t-primary-400"
    />
  )
}
