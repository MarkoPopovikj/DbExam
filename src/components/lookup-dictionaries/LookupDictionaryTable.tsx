"use client"

import * as React from "react"
import { Skeleton } from "@/components/Skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/Table"
import { usePageSizeFooter } from "@/hooks/usePageSizeFooter"
import { usePaginatedData } from "@/hooks/usePaginatedData"
import { cx } from "@/lib/utils"
import { getDisplayedRangeCursorBased } from "@/lib/utils/tablePagination"
import { useQueryState, useQueryStates } from "nuqs"
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { useLookupDictionaries } from "@/query/useLookupDictionaries"
import { TableEmptyMessage } from "../table/TableEmptyMessage"
import { TableLoadingOverlay } from "../table/TableLoadingOverlay"
import { TablePaginationFooter } from "../table/TablePaginationFooter"
import { LookupDictionary } from "@/lib/api/types/LookupDictionary"
import { columns } from "./columns"
import { DictionaryDetailsDrawer } from "./DictionaryDetailsDrawer"

export function LookupDictionaryTable() {
  const [selectedDictionary, setSelectedDictionary] =
    React.useState<LookupDictionary | null>(null)

  const [cursor, setCursor] = React.useState<string | undefined>(undefined)
  const [previousCursors, setPreviousCursors] = React.useState<string[]>([])

  const [limitFromUrl, setLimitFromUrl] = useQueryState("limit", {
    parse: (val) => (val ? parseInt(val, 10) : undefined),
    serialize: (val) => (val ? val.toString() : ""),
  })

  const limit = limitFromUrl ?? 20
  const pageSizeFooter = usePageSizeFooter({
    limit,
    setLimit: (newLimit) => setLimitFromUrl(newLimit),
    onLimitChange: () => {
      setCursor(undefined)
      setPreviousCursors([])
    },
  })

  const [queryFilters] = useQueryStates({
    search: { parse: (val) => val ?? undefined, serialize: (val) => val ?? "" },
  })

  const filters = React.useMemo(
    () => ({
      cursor,
      limit,
      search: queryFilters.search || undefined,
    }),
    [queryFilters.search, cursor, limit],
  )

  const { data, isLoading } = useLookupDictionaries(filters)
  const items = data?.dictionaries ?? []
  const hasNextPage = data?.hasNextPage ?? false
  const nextCursor = data?.nextCursor
  const hasPrevPage = previousCursors.length > 0

  const {
    displayedData: displayedItems,
    isPaginating,
    shouldShowSkeleton,
    showOverlay,
    overlayOpacity,
  } = usePaginatedData<LookupDictionary>({
    data: items,
    isLoading,
    resetTriggers: [limit, queryFilters.search],
  })

  const table = useReactTable({
    data: displayedItems.length > 0 ? displayedItems : items,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: -1,
  })

  const handleNext = () => {
    if (hasNextPage && nextCursor) {
      setPreviousCursors((prev) => [...prev, cursor!])
      setCursor(nextCursor)
    }
  }

  const handlePrev = () => {
    const prev = [...previousCursors]
    const lastCursor = prev.pop()
    setPreviousCursors(prev)
    setCursor(lastCursor)
  }

  const displayedRange = React.useMemo(
    () =>
      getDisplayedRangeCursorBased(previousCursors.length, limit, items.length),
    [items.length, previousCursors.length, limit],
  )

  return (
    <>
      <div className="space-y-3">
        <div className="relative overflow-hidden overflow-x-auto">
          <div
            className={cx("relative", isPaginating && "pointer-events-none")}
          >
            <Table>
              <TableHead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-y border-gray-200 dark:border-gray-800"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHeaderCell
                        key={header.id}
                        className={cx(
                          "whitespace-nowrap py-1 text-sm sm:text-xs",
                          (header.column.columnDef.meta as any)?.className,
                        )}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                      </TableHeaderCell>
                    ))}
                  </TableRow>
                ))}
              </TableHead>
              <TableBody>
                {shouldShowSkeleton ? (
                  [...Array(10)].map((_, i) => (
                    <TableRow key={i}>
                      {columns.map((_, j) => (
                        <TableCell key={j} className="px-4 py-3">
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : items.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      onClick={(e) => {
                        const target = e.target as HTMLElement
                        if (
                          target.closest("button") ||
                          target.closest('[role="menuitem"]')
                        ) {
                          return
                        }
                        setSelectedDictionary(row.original)
                      }}
                      className="group cursor-pointer select-none transition-colors hover:bg-gray-50 hover:dark:bg-gray-900"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cx(
                            "relative whitespace-nowrap px-4 py-2 text-gray-600 dark:text-gray-400",
                            (cell.column.columnDef.meta as any)?.className,
                          )}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableEmptyMessage
                    colSpan={columns.length}
                    filters={filters}
                    resource="речници"
                  />
                )}
              </TableBody>
            </Table>
            <TableLoadingOverlay show={showOverlay} opacity={overlayOpacity} />
          </div>
        </div>

        <TablePaginationFooter
          limit={pageSizeFooter.limit}
          onLimitChange={pageSizeFooter.handleLimitChange}
          onCustomLimitSubmit={pageSizeFooter.handleCustomLimitSubmit}
          onCustomLimitBlur={pageSizeFooter.handleCustomLimitBlur}
          customLimit={pageSizeFooter.customLimit}
          onCustomLimitChange={pageSizeFooter.setCustomLimit}
          showCustomInput={pageSizeFooter.showCustomInput}
          pageSizeOptions={pageSizeFooter.pageSizeOptions}
          maxLimit={pageSizeFooter.maxLimit}
          displayedRange={displayedRange}
          hasNext={hasNextPage}
          hasPrev={hasPrevPage}
          onNext={handleNext}
          onPrev={handlePrev}
          limitSelectId="dict-limit-select"
        />
      </div>

      {selectedDictionary && (
        <DictionaryDetailsDrawer
          open={!!selectedDictionary}
          onOpenChange={(isOpen) => !isOpen && setSelectedDictionary(null)}
          dictionary={selectedDictionary}
        />
      )}
    </>
  )
}
