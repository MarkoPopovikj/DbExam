"use client"

import * as React from "react"
import { RiArrowDownSLine } from "@remixicon/react"
import { Input } from "@/components/Input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/Popover"
import { cx, focusInput, hasErrorInput } from "@/lib/utils"
import {
  JOB_TYPE_ICONS,
  getJobTypeIcon,
  resolveJobTypeIconName,
} from "./jobTypeIcons"

interface IconPickerProps {
  value: string
  onChange: (icon: string) => void
  hasError?: boolean
}

export function IconPicker({ value, onChange, hasError }: IconPickerProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")

  const selectedName = resolveJobTypeIconName(value)
  const SelectedIcon = getJobTypeIcon(value)

  const query = search.trim().toLowerCase()
  const filtered = query
    ? JOB_TYPE_ICONS.filter(
        (entry) =>
          entry.name.includes(query) ||
          entry.keywords.toLowerCase().includes(query),
      )
    : JOB_TYPE_ICONS

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (!nextOpen) setSearch("")
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cx(
            "flex w-full items-center gap-3 rounded-md border px-2.5 py-2 shadow-sm outline-none transition sm:text-sm",
            "border-gray-300 dark:border-gray-800",
            "bg-white dark:bg-gray-950",
            "text-gray-900 dark:text-gray-50",
            focusInput,
            hasError && hasErrorInput,
          )}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary-100 bg-primary-50 text-primary-600 dark:border-gray-700 dark:bg-gray-900 dark:text-primary-300">
            <SelectedIcon className="size-5" />
          </span>
          <span className="min-w-0 flex-1 truncate text-left">
            {value ? selectedName : "Изберете икона"}
          </span>
          <RiArrowDownSLine className="size-4 shrink-0 text-gray-400" />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] p-3"
        onWheel={(e) => e.stopPropagation()}
      >
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Пребарај икони..."
          autoFocus
        />

        <div className="mt-3 grid max-h-56 grid-cols-6 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-8">
          {filtered.map((entry) => {
            const isSelected = entry.name === selectedName
            return (
              <button
                key={entry.name}
                type="button"
                title={entry.name}
                onClick={() => {
                  onChange(entry.name)
                  setOpen(false)
                  setSearch("")
                }}
                className={cx(
                  "flex aspect-square items-center justify-center rounded-md border transition",
                  isSelected
                    ? "border-primary-500 bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-300"
                    : "border-transparent text-gray-600 hover:bg-gray-100 dark:text-gray-300 hover:dark:bg-gray-900",
                )}
              >
                <entry.Icon className="size-5" />
              </button>
            )
          })}

          {filtered.length === 0 && (
            <p className="col-span-full py-4 text-center text-sm text-gray-500 dark:text-gray-400">
              Нема пронајдени икони
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
