"use client"

import { Card } from "@/components/Card"
import { cx } from "@/lib/utils"
import { JobStatus } from "@/lib/api/types/Job"
import { JOB_STATUS_LABELS, JOB_STATUS_STYLES } from "./columns"

const STATUS_ORDER: JobStatus[] = [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
]

// Totals per status across ALL of the user's jobs (from the by-user route),
// not just the current page.
export function JobStatusCounts({
  counts,
}: {
  counts: Record<JobStatus, number>
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {STATUS_ORDER.map((status) => {
        const value = counts?.[status] ?? 0
        return (
          <Card key={status} className={cx("p-4", value === 0 && "opacity-60")}>
            <span
              className={cx(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                JOB_STATUS_STYLES[status],
              )}
            >
              {JOB_STATUS_LABELS[status]}
            </span>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-gray-900 dark:text-gray-50">
              {value}
            </p>
          </Card>
        )
      })}
    </div>
  )
}
