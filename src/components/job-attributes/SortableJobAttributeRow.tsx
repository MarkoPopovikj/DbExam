"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { RiDraggable, RiPencilLine, RiDeleteBinLine } from "@remixicon/react"
import { JobAttribute } from "@/lib/api/types/JobAttribute"
import { AttributeDataType } from "@/types/AttributeDataType"
import { cx } from "@/lib/utils"

interface SortableJobAttributeRowProps {
  attribute: JobAttribute
  onEdit: (attribute: JobAttribute) => void
  onDelete: (e: React.MouseEvent, attribute: JobAttribute) => void
}

const formatDataType = (type: AttributeDataType): string => {
  const types: Record<string, string> = {
    STRING: "Текст",
    NUMERIC: "Број",
    BOOLEAN: "Да/Не (Boolean)",
    LOOKUP: "Речник",
    FILE: "Датотека",
  }
  return types[type] || String(type)
}

export function SortableJobAttributeRow({
  attribute,
  onEdit,
  onDelete,
}: SortableJobAttributeRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: attribute.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cx(
        "group flex items-center justify-between border-b border-gray-100 px-3 py-2.5 transition-colors last:border-0 dark:border-gray-800",
        isDragging
          ? "relative z-10 scale-[1.02] bg-white shadow-md dark:bg-gray-900"
          : "bg-transparent hover:bg-gray-50 dark:hover:bg-gray-900/50"
      )}
    >
      <div className="flex items-center gap-3 overflow-hidden">
        <button
          type="button"
          className="cursor-grab touch-none text-gray-400 hover:text-gray-600 active:cursor-grabbing dark:text-gray-500 dark:hover:text-gray-300"
          {...attributes}
          {...listeners}
          aria-label="Премести атрибут"
        >
          <RiDraggable className="size-5" />
        </button>

        <div className="flex flex-col items-start truncate">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-medium text-gray-900 dark:text-gray-100">
              {attribute.name}
            </span>
            {attribute.is_required && (
              <span
                className="text-lg leading-none text-red-500"
                title="Задолжително поле"
              >
                *
              </span>
            )}
          </div>

          <span className="mt-0.5 inline-block rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            {formatDataType(attribute.attribute_data_type)}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 sm:opacity-100">
        <button
          onClick={() => onEdit(attribute)}
          className="flex size-8 items-center justify-center rounded text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-gray-100"
          title="Уреди"
        >
          <RiPencilLine className="size-4" />
        </button>
        <button
          onClick={(e) => onDelete(e, attribute)}
          className="flex size-8 items-center justify-center rounded text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
          title="Избриши"
        >
          <RiDeleteBinLine className="size-4" />
        </button>
      </div>
    </div>
  )
}
