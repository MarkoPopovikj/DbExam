"use client"

import Link from "next/link"
import { RiArrowRightSLine } from "@remixicon/react"
import { useUsers } from "@/query/useUsers"
import { Skeleton } from "@/components/Skeleton"
import { Card } from "@/components/Card"
import type { User } from "@/lib/api/types/Auth"

const ROLE_LABELS: Record<User["role"], string> = {
  admin: "Администратор",
  worker: "Оператор",
}

function getInitials(firstName?: string, lastName?: string, username?: string) {
  const name = [firstName, lastName].filter(Boolean).join(" ") || username || ""
  return name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "??"
}

interface Props {
  userId: number
}

export function JobCreatorCard({ userId }: Props) {
  const { data, isLoading } = useUsers({ limit: 100 })

  if (isLoading) {
    return <Skeleton className="h-20 w-full rounded-lg" />
  }

  const user = data?.users.find((u) => u.id === userId)

  if (!user) {
    return (
      <Card className="p-4">
        <p className="text-sm text-gray-400 dark:text-gray-500">
          Корисникот не е пронајден (ID: {userId})
        </p>
      </Card>
    )
  }

  const displayName =
    [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username

  return (
    <Card
      asChild
      className="group block p-4 transition-colors hover:border-gray-300 hover:bg-gray-50 dark:hover:border-gray-700 dark:hover:bg-gray-900/40"
    >
      <Link href={`/admin/users/edit/${user.id}`}>
        <div className="flex items-center gap-4">
          {user.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={displayName}
              className="size-14 rounded-xl border border-gray-200 object-cover shadow-sm dark:border-gray-800"
            />
          ) : (
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-sm font-semibold text-gray-700 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
              {getInitials(user.first_name, user.last_name, user.username)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate font-semibold text-gray-900 dark:text-gray-50">
                {displayName}
              </p>
              <span className="shrink-0 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                {ROLE_LABELS[user.role]}
              </span>
            </div>
            <p className="truncate text-sm text-gray-500 dark:text-gray-400">
              @{user.username}
            </p>
            <p className="truncate text-sm text-gray-500 dark:text-gray-400">
              {user.email}
            </p>
          </div>

          <RiArrowRightSLine className="size-5 shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5 dark:text-gray-500" />
        </div>
      </Link>
    </Card>
  )
}
