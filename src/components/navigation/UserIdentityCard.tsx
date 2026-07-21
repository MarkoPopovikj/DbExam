"use client"

import { Skeleton } from "../Skeleton"
import { useUser } from "@/query/useUser"
import { cx } from "@/lib/utils"
import { RiArrowRightSLine } from "@remixicon/react"
import { UserAvatar } from "./UserAvatar"

export const UserIdentityCardDesktop = ({
  isCollapsed,
}: {
  isCollapsed?: boolean
}) => {
  const { data: user, isLoading } = useUser()

  if (isLoading) {
    return (
      <div className="flex h-12 w-full items-center gap-x-2.5 rounded-md border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-950">
        <Skeleton className="size-8 rounded-full" />
        {!isCollapsed && (
          <div className="flex flex-col gap-1">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-2 w-12" />
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      className={cx(
        "flex h-12 w-full items-center gap-x-2.5 rounded-md border border-gray-200 bg-white p-2 text-sm shadow-sm transition-all dark:border-gray-800 dark:bg-gray-950",
        isCollapsed ? "justify-center" : "px-3",
      )}
    >
      <UserAvatar
        src={user?.avatar_url}
        name={user?.display_name || user?.username}
        fallback="??"
        className="size-8"
        initialsClassName="text-[10px]"
      />

      {!isCollapsed && (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-50">
            {user?.display_name || user?.username}
          </p>
          <p className="truncate text-xs text-gray-500">@{user?.username}</p>
        </div>
      )}
    </div>
  )
}

export const UserIdentityCardMobile = () => {
  const { data: user, isLoading } = useUser()

  if (isLoading) return <Skeleton className="h-8 w-32 rounded-md" />

  return (
    <div className="flex min-w-0 items-center gap-x-2 p-2">
      <UserAvatar
        src={user?.avatar_url}
        name={user?.display_name || user?.username}
        fallback="??"
        className="size-7"
        initialsClassName="text-[10px]"
      />
      <RiArrowRightSLine className="size-4 text-gray-400" />
      <span className="truncate text-sm font-medium text-gray-900 dark:text-gray-50">
        {user?.display_name || "Сметка"}
      </span>
    </div>
  )
}
