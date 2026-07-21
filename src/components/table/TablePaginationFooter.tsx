"use client"

import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/Select"
import { isPresetLimit } from "@/lib/utils/tablePagination"
import type { DisplayedRange } from "@/lib/utils/tablePagination"
import { DataTablePagination } from "./DataTablePagination"

export interface TablePaginationFooterProps {
  limit: number
  onLimitChange: (newLimit: string) => void
  onCustomLimitSubmit: (e: React.FormEvent) => void
  onCustomLimitBlur: () => void
  customLimit: string
  onCustomLimitChange: (value: string) => void
  showCustomInput: boolean
  pageSizeOptions: readonly number[]
  maxLimit: number
  displayedRange: DisplayedRange | null
  hasNext: boolean
  hasPrev: boolean
  onNext: () => void
  onPrev: () => void
  limitSelectId?: string
}

export function TablePaginationFooter({
  limit,
  onLimitChange,
  onCustomLimitSubmit,
  onCustomLimitBlur,
  customLimit,
  onCustomLimitChange,
  showCustomInput,
  pageSizeOptions,
  maxLimit,
  displayedRange,
  hasNext,
  hasPrev,
  onNext,
  onPrev,
  limitSelectId = "limit-select",
}: TablePaginationFooterProps) {
  const selectValue = isPresetLimit(limit, pageSizeOptions)
    ? limit.toString()
    : "custom"

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <Label
          htmlFor={limitSelectId}
          className="text-xs text-gray-500 dark:text-gray-400"
        >
          Прикажи:
        </Label>
        {showCustomInput ? (
          <form onSubmit={onCustomLimitSubmit} className="flex items-center gap-1">
            <Input
              type="number"
              min={1}
              max={maxLimit}
              value={customLimit}
              onChange={(e) => onCustomLimitChange(e.target.value)}
              onBlur={onCustomLimitBlur}
              className="h-7 w-20 text-xs"
              autoFocus
              placeholder={limit.toString()}
            />
          </form>
        ) : (
          <Select value={selectValue} onValueChange={onLimitChange}>
            <SelectTrigger id={limitSelectId} className="h-7 w-20 text-xs">
              <SelectValue>
                {isPresetLimit(limit, pageSizeOptions)
                  ? limit.toString()
                  : limit.toString()}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={size.toString()}>
                  {size}
                </SelectItem>
              ))}
              <SelectItem value="custom">Сопствено</SelectItem>
            </SelectContent>
          </Select>
        )}
        {displayedRange && (
          <>
            <span className="text-xs text-gray-400 dark:text-gray-600">•</span>
            <span className="whitespace-nowrap text-xs text-gray-500 dark:text-gray-400">
              {displayedRange.start} до {displayedRange.end}
            </span>
          </>
        )}
      </div>
      <DataTablePagination
        onNext={onNext}
        onPrev={onPrev}
        hasNext={hasNext}
        hasPrev={hasPrev}
      />
    </div>
  )
}
