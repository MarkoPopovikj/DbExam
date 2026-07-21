"use client"

import { JobType } from "@/lib/api/types/JobType"
import { ColumnDef, createColumnHelper } from "@tanstack/react-table"
import { DataTableColumnHeader } from "../table/DataTableColumnHeader"
import { DataTableRowActions, TableAction } from "../table/DataTableRowActions"
import { useRouter, useSearchParams } from "next/navigation"
import { format } from "date-fns"
import { useActivateJobType } from "@/query/useJobTypes"
import { toast } from "sonner"
import { cx } from "@/lib/utils"
import { getJobTypeIcon } from "./jobTypeIcons"

const columnHelper = createColumnHelper<JobType>()

export const columns: ColumnDef<JobType>[] = [
  columnHelper.accessor("icon", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Икона" />
    ),
    enableSorting: false,
    meta: {
      className: "text-left w-16",
    },
    cell: ({ getValue }) => {
      const Icon = getJobTypeIcon(getValue())
      return (
        <span className="inline-flex size-9 items-center justify-center rounded-lg border border-primary-100 bg-primary-50 text-primary-600 dark:border-gray-700 dark:bg-gray-900 dark:text-primary-300">
          <Icon className="size-5" />
        </span>
      )
    },
  }),

  columnHelper.accessor("name", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Име" />
    ),
    enableSorting: false,
    meta: {
      className: "text-left",
    },
    cell: ({ getValue }) => {
      return (
        <span className="font-medium text-gray-900 dark:text-gray-50">
          {getValue() || "—"}
        </span>
      )
    },
  }),

  columnHelper.accessor("description", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Опис" />
    ),
    enableSorting: false,
    meta: {
      className: "text-left max-w-sm",
    },
    cell: ({ getValue }) => {
      const text = getValue()
      if (!text) return <span className="text-gray-400">—</span>

      const isLong = text.length > 50
      const displayText = isLong ? `${text.substring(0, 50)}...` : text

      return (
        <span
          className="block truncate text-sm text-gray-500 dark:text-gray-400"
          title={text}
        >
          {displayText}
        </span>
      )
    },
  }),

  columnHelper.accessor("typical_days", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Времетраење" />
    ),
    enableSorting: false,
    meta: {
      className: "text-left",
    },
    cell: ({ getValue }) => {
      const value = getValue()
      if (!value) return <span className="text-gray-400">—</span>
      // Legacy rows may still hold free text ("5–7 работни дена") — show
      // those verbatim; only numeric values get the suffix.
      const isNumeric = /^\d+(\s*[-–]\s*\d+)?$/.test(value.trim())
      return (
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {isNumeric
            ? `${value} ${value.trim() === "1" ? "ден" : "дена"}`
            : value}
        </span>
      )
    },
  }),

  columnHelper.accessor("active", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Статус" />
    ),
    enableSorting: false,
    meta: {
      className: "text-left",
    },
    cell: ({ getValue }) => {
      const isActive = getValue()
      return (
        <span
          className={cx(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
            isActive
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
              : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400"
          )}
        >
          {isActive ? "Активен" : "Неактивен"}
        </span>
      )
    },
  }),

  columnHelper.accessor("created_on", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Креирано" />
    ),
    enableSorting: false,
    meta: {
      className: "text-left",
    },
    cell: ({ getValue }) => {
      const dateStr = getValue()
      if (!dateStr) return <span className="text-gray-400">—</span>
      return (
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {format(new Date(dateStr), "dd.MM.yyyy")}
        </span>
      )
    },
  }),

  // Actions column
  columnHelper.display({
    id: "actions",
    header: "Акции",
    meta: {
      className: "text-right w-16",
    },
    cell: ({ row }) => <JobTypeActions jobType={row.original} />,
  }),
] as ColumnDef<JobType>[]

function JobTypeActions({ jobType }: { jobType: JobType }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activateMutation = useActivateJobType()

  const handleEdit = () => {
    router.push(`/admin/jobs/types/${jobType.id}`)
  }

  const handleDelete = () => {
    const params = new URLSearchParams(searchParams)
    params.set("delete", jobType.id.toString())
    router.push(`?${params.toString()}`, { scroll: false })
  }

  const handleToggleActive = () => {
    activateMutation.mutate(jobType.id, {
      onSuccess: () => {
        toast.success(
          `Видот е успешно ${jobType.active ? "деактивиран" : "активиран"}`
        )
      },
      onError: () => {
        toast.error("Грешка при промена на статусот")
      },
    })
  }

  const actions: TableAction<JobType>[] = [
    {
      label: "Уреди",
      onClick: handleEdit,
    },
    {
      label: jobType.active ? "Деактивирај" : "Активирај",
      onClick: handleToggleActive,
    },
    {
      label: "Избриши",
      onClick: handleDelete,
      variant: "destructive",
    },
  ]

  return (
    <div
      data-action-button
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <DataTableRowActions
        row={{ original: jobType } as any}
        actions={actions}
      />
    </div>
  )
}
