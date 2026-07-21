"use client"

import { LookupDictionary } from "@/lib/api/types/LookupDictionary"
import { ColumnDef, createColumnHelper } from "@tanstack/react-table"
import { DataTableColumnHeader } from "../table/DataTableColumnHeader"
import { DataTableRowActions, TableAction } from "../table/DataTableRowActions"
import { useRouter, useSearchParams } from "next/navigation"
import { getLocalizedText } from "@/lib/utils/localized"

const columnHelper = createColumnHelper<LookupDictionary>()

export const columns: ColumnDef<LookupDictionary>[] = [
  columnHelper.accessor("name", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Име" />
    ),
    enableSorting: false,
    meta: {
      className: "text-left",
    },
    cell: function NameCell({ getValue }) {
      const language = "mk"
      const displayText = getLocalizedText(getValue(), language, "—")

      return (
        <span className="font-medium text-gray-900 dark:text-gray-50">
          {displayText}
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
    cell: function DescriptionCell({ getValue }) {
      const language = "mk"
      const text = getLocalizedText(getValue(), language, "")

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

  // Actions column
  columnHelper.display({
    id: "actions",
    header: "Акции",
    meta: {
      className: "text-right w-16",
    },
    cell: ({ row }) => <LookupDictionaryActions dictionary={row.original} />,
  }),
] as ColumnDef<LookupDictionary>[]

function LookupDictionaryActions({ dictionary }: { dictionary: LookupDictionary }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleEdit = () => {
    const params = new URLSearchParams(searchParams)
    params.set("edit", dictionary.id.toString())
    router.push(`?${params.toString()}`, { scroll: false })
  }

  const handleDelete = () => {
    const params = new URLSearchParams(searchParams)
    params.set("delete", dictionary.id.toString())
    router.push(`?${params.toString()}`, { scroll: false })
  }

  const actions: TableAction<LookupDictionary>[] = [
    {
      label: "Уреди",
      onClick: handleEdit,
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
        row={{ original: dictionary } as any}
        actions={actions}
      />
    </div>
  )
}
