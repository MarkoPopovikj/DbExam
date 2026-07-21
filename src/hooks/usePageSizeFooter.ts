import {
  DEFAULT_MAX_LIMIT,
  PAGE_SIZE_OPTIONS,
  type DisplayedRange,
} from "@/lib/utils/tablePagination"
import * as React from "react"

export interface UsePageSizeFooterOptions {
  limit: number
  setLimit: (limit: number) => void
  onLimitChange?: (newLimit: number) => void
  maxLimit?: number
  pageSizeOptions?: readonly number[]
}

export interface UsePageSizeFooterReturn {
  limit: number
  handleLimitChange: (newLimit: string) => void
  handleCustomLimitSubmit: (e: React.FormEvent) => void
  handleCustomLimitBlur: () => void
  customLimit: string
  setCustomLimit: React.Dispatch<React.SetStateAction<string>>
  showCustomInput: boolean
  pageSizeOptions: readonly number[]
  maxLimit: number
}

export function usePageSizeFooter({
  limit,
  setLimit,
  onLimitChange,
  maxLimit = DEFAULT_MAX_LIMIT,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
}: UsePageSizeFooterOptions): UsePageSizeFooterReturn {
  const [customLimit, setCustomLimit] = React.useState("")
  const [showCustomInput, setShowCustomInput] = React.useState(false)

  const applyLimit = React.useCallback(
    (newLimit: number) => {
      setLimit(newLimit)
      onLimitChange?.(newLimit)
    },
    [setLimit, onLimitChange],
  )

  const handleLimitChange = React.useCallback(
    (newLimit: string) => {
      if (newLimit === "custom") {
        setShowCustomInput(true)
        setCustomLimit(limit.toString())
      } else {
        setShowCustomInput(false)
        setCustomLimit("")
        applyLimit(parseInt(newLimit, 10))
      }
    },
    [limit, applyLimit],
  )

  const handleCustomLimitSubmit = React.useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      const numValue = parseInt(customLimit, 10)
      if (numValue > 0 && numValue <= maxLimit) {
        applyLimit(numValue)
        setShowCustomInput(false)
        setCustomLimit("")
      }
    },
    [customLimit, maxLimit, applyLimit],
  )

  const handleCustomLimitBlur = React.useCallback(() => {
    const numValue = parseInt(customLimit, 10)
    if (numValue > 0 && numValue <= maxLimit) {
      applyLimit(numValue)
      setShowCustomInput(false)
      setCustomLimit("")
    } else {
      setShowCustomInput(false)
      setCustomLimit("")
    }
  }, [customLimit, maxLimit, applyLimit])

  return {
    limit,
    handleLimitChange,
    handleCustomLimitSubmit,
    handleCustomLimitBlur,
    customLimit,
    setCustomLimit,
    showCustomInput,
    pageSizeOptions,
    maxLimit,
  }
}

export type { DisplayedRange }
