"use client"

import { Job, JobListItem, JobStatus } from "@/lib/api/types/Job"
import { ColumnDef, createColumnHelper } from "@tanstack/react-table"
import { DataTableColumnHeader } from "../table/DataTableColumnHeader"
import { DataTableRowActions, TableAction } from "../table/DataTableRowActions"
import { useRouter, useSearchParams } from "next/navigation"
import { format } from "date-fns"
import { useUpdateJob } from "@/query/useJobs"
import { toast } from "sonner"
import { cx } from "@/lib/utils"

const columnHelper = createColumnHelper<JobListItem>()

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  PENDING: "На чекање",
  IN_PROGRESS: "Во тек",
  COMPLETED: "Завршена",
  CANCELLED: "Откажана",
}

export const JOB_STATUS_STYLES: Record<JobStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  IN_PROGRESS: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  COMPLETED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  CANCELLED: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400",
}

export const columns: ColumnDef<JobListItem>[] = [
  columnHelper.accessor("id", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="ID" />,
    enableSorting: false,
    meta: { className: "text-left w-16" },
    cell: ({ getValue }) => (
      <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
        #{getValue()}
      </span>
    ),
  }),

  columnHelper.accessor("job_type_id", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Вид" />,
    enableSorting: false,
    meta: { className: "text-left min-w-[140px]" },
    cell: ({ row }) => {
      const name = row.original.job_type?.name
      if (!name) {
        return (
          <span
            className="text-sm italic text-gray-400 dark:text-gray-500"
            title={`#${row.original.job_type_id}`}
          >
            Избришан вид
          </span>
        )
      }
      return (
        <span
          className="line-clamp-2 max-w-[220px] whitespace-normal font-medium leading-snug text-gray-900 dark:text-gray-50"
          title={name}
        >
          {name}
        </span>
      )
    },
  }),

  columnHelper.accessor("user_id", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Корисник" />,
    enableSorting: false,
    meta: { className: "text-left min-w-[160px]" },
    cell: ({ row }) => {
      const user = row.original.user
      const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(" ")
      if (!fullName) {
        return (
          <span
            className="text-sm italic text-gray-400 dark:text-gray-500"
            title={`#${row.original.user_id}`}
          >
            Избришан корисник
          </span>
        )
      }
      return (
        <span
          className="block max-w-[220px] truncate text-sm text-gray-700 dark:text-gray-300"
          title={fullName}
        >
          {fullName}
        </span>
      )
    },
  }),

  columnHelper.accessor("job_status", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Статус" />,
    enableSorting: false,
    meta: { className: "text-left" },
    cell: ({ getValue }) => {
      const status = getValue() as JobStatus
      return (
        <span
          className={cx(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
            JOB_STATUS_STYLES[status] ?? "bg-gray-100 text-gray-800"
          )}
        >
          {JOB_STATUS_LABELS[status] ?? status}
        </span>
      )
    },
  }),

  columnHelper.accessor("created_on", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Креирано" />,
    enableSorting: false,
    meta: { className: "text-left" },
    cell: ({ getValue }) => {
      const dateStr = getValue()
      if (!dateStr) return <span className="text-gray-400">—</span>
      return (
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {format(new Date(dateStr), "dd.MM.yyyy HH:mm")}
        </span>
      )
    },
  }),

  columnHelper.display({
    id: "actions",
    header: "Акции",
    meta: { className: "text-right w-16" },
    cell: ({ row }) => <JobActions job={row.original} />,
  }),
] as ColumnDef<JobListItem>[]

function JobActions({ job }: { job: Job }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const updateMutation = useUpdateJob()

  const handleView = () => {
    router.push(`/admin/jobs/list/${job.id}`)
  }

  const handleDelete = () => {
    const params = new URLSearchParams(searchParams)
    params.set("delete", job.id.toString())
    router.push(`?${params.toString()}`, { scroll: false })
  }

  const handleChangeStatus = (status: JobStatus) => {
    updateMutation.mutate(
      { id: job.id, data: { job_status: status } },
      {
        onSuccess: () => toast.success("Статусот е успешно променет"),
        onError: () => toast.error("Грешка при промена на статусот"),
      }
    )
  }

  const statusActions: TableAction<Job>[] = (
    ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"] as JobStatus[]
  )
    .filter((s) => s !== job.job_status)
    .map((s) => ({
      label: `→ ${JOB_STATUS_LABELS[s]}`,
      onClick: () => handleChangeStatus(s),
    }))

  const actions: TableAction<Job>[] = [
    { label: "Прегледај", onClick: handleView },
    ...statusActions,
    { label: "Избриши", onClick: handleDelete, variant: "destructive" },
  ]

  return (
    <div
      data-action-button
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <DataTableRowActions row={{ original: job } as any} actions={actions} />
    </div>
  )
}
