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
import { useRouter } from "next/navigation"
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { useJobs, useJobsByUser } from "@/query/useJobs"
import { TableEmptyMessage } from "../table/TableEmptyMessage"
import { TableLoadingOverlay } from "../table/TableLoadingOverlay"
import { TablePaginationFooter } from "../table/TablePaginationFooter"
import { JobListItem } from "@/lib/api/types/Job"
import { columns } from "./columns"
import { JobStatusCounts } from "./JobStatusCounts"
import { JobsFilterBar } from "./JobsFilterBar"

interface JobTableProps {
  // When set, renders that user's jobs via /v1/jobs/by-user/:userId plus
  // per-status totals. When omitted, renders the admin-wide /v1/jobs list.
  userId?: number
}

export function JobTable({ userId }: JobTableProps) {
  const router = useRouter()
  const [cursor, setCursor] = React.useState<number | undefined>(undefined)
  const [previousCursors, setPreviousCursors] = React.useState<number[]>([])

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
    job_status: { parse: (val) => val ?? undefined, serialize: (val) => val ?? "" },
    job_type_id: {
      parse: (val) => (val ? parseInt(val, 10) : undefined),
      serialize: (val) => (val ? val.toString() : ""),
    },
  })

  const filters = React.useMemo(
    () => ({
      cursor,
      limit,
      job_status: (queryFilters.job_status as any) || undefined,
      job_type_id: queryFilters.job_type_id || undefined,
    }),
    [queryFilters.job_status, queryFilters.job_type_id, cursor, limit],
  )

  // Any filter change resets to the first page. cursor is local state and isn't
  // reset by usePaginatedData, so we do it here (covers apply, popover-clear and
  // the bar's clear-all uniformly).
  React.useEffect(() => {
    setCursor(undefined)
    setPreviousCursors([])
  }, [queryFilters.job_status, queryFilters.job_type_id])

  // Per-user view uses the dedicated by-user route (adds status_counts); the
  // admin-wide view uses the global list. Both hooks run, only one is enabled.
  const isUserScope = userId !== undefined
  const adminQuery = useJobs(filters, { enabled: !isUserScope })
  const userQuery = useJobsByUser(userId, filters, { enabled: isUserScope })

  const data = isUserScope ? userQuery.data : adminQuery.data
  const isLoading = isUserScope ? userQuery.isLoading : adminQuery.isLoading
  const statusCounts = isUserScope ? userQuery.data?.status_counts : undefined

  const items = data?.jobs || []
  const hasNextPage = data?.hasNextPage ?? false
  const nextCursor = data?.nextCursor ? parseInt(data.nextCursor) : undefined
  const hasPrevPage = previousCursors.length > 0

  const {
    displayedData: displayedItems,
    isPaginating,
    shouldShowSkeleton,
    showOverlay,
    overlayOpacity,
  } = usePaginatedData<JobListItem>({
    data: items,
    isLoading,
    resetTriggers: [limit, queryFilters.job_status, queryFilters.job_type_id],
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
    () => getDisplayedRangeCursorBased(previousCursors.length, limit, items.length),
    [items.length, previousCursors.length, limit],
  )

  return (
    <div className="space-y-3">
      {isUserScope && statusCounts && <JobStatusCounts counts={statusCounts} />}
      <JobsFilterBar />
      <div className="relative overflow-hidden overflow-x-auto">
        <div className={cx("relative", isPaginating && "pointer-events-none")}>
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
                        target.closest('[role="menuitem"]') ||
                        target.closest("[data-action-button]")
                      ) {
                        return
                      }
                      router.push(`/admin/jobs/list/${row.original.id}`)
                    }}
                    className="group cursor-pointer transition-colors hover:bg-gray-50 hover:dark:bg-gray-900"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cx(
                          "relative whitespace-nowrap px-4 py-2 text-gray-600 dark:text-gray-400",
                          (cell.column.columnDef.meta as any)?.className,
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableEmptyMessage
                  colSpan={columns.length}
                  filters={filters}
                  resource="обврски"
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
        limitSelectId="job-limit-select"
      />
    </div>
  )
}
