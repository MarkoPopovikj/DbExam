"use client"

import { format } from "date-fns"
import { cx } from "@/lib/utils"
import { Card } from "@/components/Card"
import type { JobEvent, JobStatus } from "@/lib/api/types/Job"
import { JOB_STATUS_LABELS } from "./columns"

const STATUS_DOT: Record<JobStatus, { dot: string; ring: string }> = {
  PENDING: { dot: "bg-amber-500", ring: "ring-amber-500/20" },
  IN_PROGRESS: { dot: "bg-blue-500", ring: "ring-blue-500/20" },
  COMPLETED: { dot: "bg-emerald-500", ring: "ring-emerald-500/20" },
  CANCELLED: { dot: "bg-gray-400 dark:bg-gray-600", ring: "ring-gray-400/20" },
}

interface Props {
  events: JobEvent[]
}

// Read-only history. The endpoint already returns events newest-first, so the
// top of the timeline is the current status.
export function JobEventsTimeline({ events }: Props) {
  if (events.length === 0) {
    return (
      <p className="text-sm text-gray-400 dark:text-gray-500">
        Нема забележани настани.
      </p>
    )
  }

  return (
    <Card className="p-5">
      <ol role="list" className="space-y-6">
        {events.map((event, i) => {
          const isLast = i === events.length - 1
          const colors = STATUS_DOT[event.event_type] ?? STATUS_DOT.CANCELLED
          return (
            <li key={event.id} className="relative flex gap-x-4">
              {/* connector line — masked behind the dot, trimmed on the last row */}
              <div
                className={cx(
                  "absolute left-0 top-0 flex w-6 justify-center",
                  isLast ? "h-6" : "-bottom-6",
                )}
              >
                <span className="w-px bg-gray-200 dark:bg-gray-800" />
              </div>

              {/* dot */}
              <div className="relative flex size-6 flex-none items-center justify-center bg-white dark:bg-[#090E1A]">
                <span
                  className={cx(
                    "size-2.5 rounded-full",
                    colors.dot,
                    i === 0 && cx("ring-4", colors.ring),
                  )}
                />
              </div>

              {/* content — date is vertically centered against the whole entry */}
              <div className="flex flex-auto items-center justify-between gap-x-3 py-0.5">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">
                    {JOB_STATUS_LABELS[event.event_type] ?? event.event_type}
                    {i === 0 && (
                      <span className="ml-2 align-middle text-xs font-normal text-gray-400 dark:text-gray-500">
                        тековно
                      </span>
                    )}
                  </p>
                  {event.label && (
                    <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                      {event.label}
                    </p>
                  )}
                </div>
                <time className="shrink-0 text-sm font-medium tabular-nums text-gray-500 dark:text-gray-400">
                  {format(new Date(event.created_on), "dd.MM.yyyy HH:mm")}
                </time>
              </div>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
