"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { RiArrowRightSLine, RiDraggable, RiListSettingsLine } from "@remixicon/react"
import { JobStepWithAttributes } from "@/lib/api/types/JobType"
import { cx } from "@/lib/utils"

interface SortableStepItemProps {
  step: JobStepWithAttributes
  onClick: () => void
}

export function SortableStepItem({ step, onClick }: SortableStepItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: step.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      className={cx(
        "group relative flex cursor-pointer items-center justify-between rounded-md border border-gray-200 bg-white p-4 transition-all hover:border-primary-600 dark:border-gray-800 dark:bg-gray-950",
        isDragging && "z-10 shadow-md ring-2 ring-primary-500 opacity-80"
      )}
    >
      <div className="flex items-center gap-3">
        {/* Drag handle */}
        <div 
          {...attributes} 
          {...listeners}
          onClick={(e) => e.stopPropagation()} // Prevent opening when trying to drag
          className="cursor-grab p-1 -ml-1 text-gray-400 hover:text-gray-600 active:cursor-grabbing dark:text-gray-600 dark:hover:text-gray-400"
        >
          <RiDraggable className="size-5" />
        </div>
        
        <div className="flex size-10 shrink-0 items-center justify-center rounded bg-gray-50 text-gray-400 group-hover:bg-primary-50 group-hover:text-primary-600 dark:bg-gray-900">
          <RiListSettingsLine className="size-5" />
        </div>
        <div className="text-left">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {step.step_name}
          </p>
          <p className="text-xs text-gray-500">
            {step.attributes?.length || 0} атрибути
          </p>
        </div>
      </div>
      
      <div className="p-1 rounded">
        <RiArrowRightSLine className="size-4 text-gray-400 group-hover:text-primary-600" />
      </div>
    </div>
  )
}
