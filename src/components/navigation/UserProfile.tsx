"use client"

import { useState, useEffect } from "react"
import { Button } from "../Button"
import { Skeleton } from "../Skeleton"
import { useSkeletonFadeOut } from "@/hooks/useSkeletonFadeOut"
import { useUser } from "@/query/useUser"
import { cx, focusRing } from "@/lib/utils"
import { RiMore2Fill } from "@remixicon/react"
import { DropdownUserProfile } from "./DropdownUserProfile"
import { UserAvatar } from "./UserAvatar"

export const UserProfileDesktop = ({
  isCollapsed,
}: {
  isCollapsed?: boolean
}) => {
  const [isMounted, setIsMounted] = useState(false)
  const { data: user, isLoading, error } = useUser()
  const { showSkeleton, skeletonClassName } = useSkeletonFadeOut({ isLoading })

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted || showSkeleton) {
    return (
      <div className="flex h-12 w-full items-center gap-3 rounded-md p-3">
        <Skeleton className={cx("size-8 shrink-0 rounded-full", skeletonClassName)} />
        {!isCollapsed && (
          <Skeleton className={cx("h-4 w-24", skeletonClassName)} />
        )}
      </div>
    )
  }

  const buttonClasses = cx(
    focusRing,
    "group flex h-12 w-full items-center justify-between rounded-md p-2 text-sm font-medium transition-colors",
    error
      ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
      : "text-gray-900 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-800",
    isCollapsed && "justify-center",
  )

  return (
    <DropdownUserProfile>
      <Button variant="ghost" className={buttonClasses}>
        <div className="flex items-center gap-3 overflow-hidden">
          <UserAvatar
            src={error ? undefined : user?.avatar_url}
            name={`${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim() || user?.username}
            fallback={error ? "!" : "?"}
            className="size-8"
            initialsClassName="text-[10px]"
          />

          {!isCollapsed && (
            <div className="flex flex-col items-start truncate">
              <span className="truncate text-sm font-semibold">
                {error
                  ? "Грешка"
                  : user?.first_name + " " + user?.last_name || user?.username}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-gray-500">
                Поставки
              </span>
            </div>
          )}
        </div>
        {!isCollapsed && (
          <RiMore2Fill className="size-4 shrink-0 text-gray-400 group-hover:text-gray-600" />
        )}
      </Button>
    </DropdownUserProfile>
  )
}

export const UserProfileMobile = () => {
  const [isMounted, setIsMounted] = useState(false)
  const { data: user, isLoading, error } = useUser()
  const { showSkeleton, skeletonClassName } = useSkeletonFadeOut({ isLoading })

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted || showSkeleton) {
    return <Skeleton className={cx("size-8 rounded-full", skeletonClassName)} />
  }

  return (
    <DropdownUserProfile align="end">
      <Button
        variant="ghost"
        className="size-10 overflow-hidden rounded-full border border-gray-200 p-0 dark:border-gray-800"
      >
        <UserAvatar
          src={error ? undefined : user?.avatar_url}
          name={`${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim() || user?.username}
          fallback={error ? "!" : "?"}
          className="size-full border-0"
          initialsClassName="text-xs"
        />
      </Button>
    </DropdownUserProfile>
  )
}
