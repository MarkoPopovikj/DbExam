"use client"

import { cx, focusRing } from "src/lib/utils"
import Link, { useLinkStatus } from "next/link"
import LoadingIndicator from "./LoadingIndicator"

interface MobileLinkWithStatusProps {
  href: string
  icon: React.ComponentType<{ className?: string }>
  name: string
  isActive: boolean
  iconSize?: "sm" | "md"
}

export function MobileLinkWithStatus({
  href,
  icon: Icon,
  name,
  isActive,
  iconSize = "md",
}: MobileLinkWithStatusProps) {
  return (
    <Link href={href}>
      <MobileLinkWithPendingState
        icon={Icon}
        name={name}
        isActive={isActive}
        iconSize={iconSize}
      />
    </Link>
  )
}

function MobileLinkWithPendingState({
  icon: Icon,
  name,
  isActive,
  iconSize = "md",
}: Omit<MobileLinkWithStatusProps, "href">) {
  const { pending } = useLinkStatus()

  return (
    <div
      className={cx(
        isActive
          ? "text-primary-600 dark:text-primary-400"
          : "text-gray-600 hover:text-gray-900 dark:text-gray-400 hover:dark:text-gray-50",
        "flex items-center gap-x-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition hover:bg-gray-100 hover:dark:bg-gray-900",
        focusRing,
        "min-h-[44px]", // Better touch target size
        "touch-manipulation",
        "select-none",
        pending && "bg-gray-100 dark:bg-gray-900",
      )}
    >
      <Icon
        className={cx(iconSize === "sm" ? "size-4" : "size-5", "shrink-0")}
        aria-hidden="true"
      />
      {name}
      <LoadingIndicator />
    </div>
  )
}
