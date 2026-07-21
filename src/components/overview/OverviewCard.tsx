"use client"

import { Skeleton } from "../Skeleton"
import { useUser } from "@/query/useUser"
import {
  RiFileCopyLine,
  RiCheckLine,
  RiUser3Line,
} from "@remixicon/react"
import { useMemo, useState } from "react"
import { UserAvatar } from "@/components/navigation/UserAvatar"

const formatDate = (value?: string | Date | null) => {
  if (!value) return "—"
  const dateStr = typeof value === "string" ? value.replace(" ", "T") : value
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) {
    return typeof value === "string" ? value.split(" ")[0] : "—"
  }
  return date.toLocaleDateString("mk-MK", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

const DisplayField = ({
  label,
  value,
  onCopy,
  isCopied,
}: {
  label: string
  value?: string | null
  onCopy?: () => void
  isCopied?: boolean
}) => (
  <div className="space-y-2">
    <span className="text-sm font-medium leading-none text-gray-900 dark:text-gray-100">
      {label}
    </span>
    <div className="flex min-h-10 w-full items-center justify-between rounded-md border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm text-gray-900 shadow-sm dark:border-gray-800 dark:bg-gray-900/50 dark:text-gray-100">
      <span className="truncate">{value || "—"}</span>
      {onCopy && value && (
        <button
          type="button"
          onClick={onCopy}
          className="ml-2 inline-flex items-center justify-center rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
          title={`Копирај ${label}`}
        >
          {isCopied ? (
            <RiCheckLine className="size-4 text-green-500" />
          ) : (
            <RiFileCopyLine className="size-4" />
          )}
        </button>
      )}
    </div>
  </div>
)

export function OverviewCard() {
  const { data: user, isLoading, error } = useUser()
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const fullName = useMemo(() => {
    if (!user) return "Вашата сметка"
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.username
  }, [user])

  const copy = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch {
      // ignore
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-950">
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-950">
        <div className="flex items-center gap-4">
          <RiUser3Line className="size-6 text-gray-500 dark:text-gray-400" />
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Не може да се вчитаат податоците за профилот.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white pb-10 dark:border-gray-800 dark:bg-gray-950">
      <div className="space-y-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-6">
            <UserAvatar
              src={user.avatar_url}
              name={fullName}
              fallback="??"
              className="size-20 rounded-xl bg-gray-50 dark:bg-gray-900"
              initialsClassName="text-xl font-semibold text-gray-400"
            />
            <div className="flex flex-col justify-center">
              <h2 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-50">
                {fullName}
              </h2>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                @{user.username}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-2">
          <div className="border-b border-gray-200 pb-3 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Основни информации</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Вашето име и контакт е-пошта</p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <DisplayField label="Име" value={user.first_name} />
            <DisplayField label="Презиме" value={user.last_name} />
            <div className="md:col-span-2">
              <DisplayField
                label="Е-пошта"
                value={user.email}
                onCopy={() => copy(user.email, "Е-пошта")}
                isCopied={copiedField === "Е-пошта"}
              />
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-2">
          <div className="border-b border-gray-200 pb-3 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Детали за профилот</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Информации за статусот на профилот</p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <DisplayField label="Член од" value={formatDate(user.created_on)} />
            <DisplayField
              label="Статус на сметка"
              value={user.is_active ? "Активна" : "Неактивна"}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
