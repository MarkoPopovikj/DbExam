import { TableRow, TableCell } from "@/components/Table"

interface TableEmptyMessageProps {
  colSpan: number
  filters?: Record<string, any>
  resource?: string
  /** When set, overrides the default messages built from `resource` and `filters`. */
  customMessages?: { filtered: string; unfiltered: string }
}

export function TableEmptyMessage({
  colSpan,
  filters = {},
  resource = "",
  customMessages,
}: TableEmptyMessageProps) {
  const hasFilters = Object.entries(filters).some(
    ([, value]) => value !== undefined,
  )

  const message = customMessages
    ? hasFilters
      ? customMessages.filtered
      : customMessages.unfiltered
    : hasFilters
      ? `Нема пронајдени резултати за ${resource}.`
      : `Нема достапни записи за ${resource}.`

  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="h-28 text-center text-gray-500">
        {message}
      </TableCell>
    </TableRow>
  )
}
