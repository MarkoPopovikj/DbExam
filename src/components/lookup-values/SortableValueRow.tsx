"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { LookupValue } from "@/lib/api/types/LookupValue"
import { RiDraggable, RiDeleteBinLine } from "@remixicon/react"

interface SortableValueRowProps {
  value: LookupValue
  displayText: string
  onEdit: (value: LookupValue) => void
  onDelete: (e: React.MouseEvent, value: LookupValue) => void
}

export function SortableValueRow({
  value,
  displayText,
  onEdit,
  onDelete,
}: SortableValueRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: value.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    // Add a slight z-index and shadow when dragging so it pops out
    zIndex: isDragging ? 10 : 1,
    boxShadow: isDragging
      ? "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)"
      : "none",
    opacity: isDragging ? 0.8 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onEdit(value)}
      // Removed the full borders, now it's just a clean horizontal line separating items
      className="group flex cursor-pointer items-center justify-between border-b border-gray-100 bg-white py-3 transition-colors last:border-0 hover:bg-gray-50 dark:border-gray-800/50 dark:bg-gray-950 dark:hover:bg-gray-900"
    >
      <div className="flex items-center gap-3 px-2">
        {/* Drag Handle - Attach the listeners ONLY here so the whole row doesn't trigger drag on click */}
        <div
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="cursor-grab p-1 text-gray-400 hover:text-gray-600 active:cursor-grabbing dark:text-gray-600 dark:hover:text-gray-400"
        >
          <RiDraggable className="h-5 w-5" />
        </div>
        <span className="font-medium text-gray-900 dark:text-gray-50">
          {displayText}
        </span>
      </div>

      <div className="px-2 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={(e) => onDelete(e, value)}
          className="rounded p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
          title="Избриши (Delete)"
        >
          <RiDeleteBinLine className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
