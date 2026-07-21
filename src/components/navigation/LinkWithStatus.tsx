"use client"

import { cx } from "@/lib/utils"
import Link, { useLinkStatus } from "next/link"
import LoadingIndicator from "./LoadingIndicator"

interface LinkWithStatusProps {
  href: string
  icon: React.ComponentType<{ className?: string }>
  name: string
  isActive: boolean
  isCollapsed: boolean
  isNested?: boolean
}

export function LinkWithStatus({
  href,
  icon: Icon,
  name,
  isActive,
  isCollapsed,
  isNested = false,
}: LinkWithStatusProps) {
  return (
    <Link 
      href={href}
      aria-current={isActive ? "page" : undefined}
      aria-label={isCollapsed ? name : undefined}
      className="block"
    >
      <LinkWithPendingState
        icon={Icon}
        name={name}
        isActive={isActive}
        isCollapsed={isCollapsed}
        isNested={isNested}
      />
    </Link>
  )
}

function LinkWithPendingState({
  icon: Icon,
  name,
  isActive,
  isCollapsed,
  isNested = false,
}: Omit<LinkWithStatusProps, "href">) {
  const { pending } = useLinkStatus()

  if (isNested) {
    return (
      <div
        className={cx(
          isActive && "text-primary-600 dark:text-primary-400",
          "flex items-center gap-x-2 rounded-md px-2 py-1 text-sm font-medium",
          "hover:bg-gray-100 hover:dark:bg-gray-900",
          "focus:outline-none",
          "active:scale-[0.98] active:bg-gray-200 active:dark:bg-gray-800",
          "touch-manipulation",
          "select-none",
          "transition-all duration-200 ease-out",
          isCollapsed && "justify-start pl-3.5",
          pending && "bg-gray-50 dark:bg-gray-900",
        )}
        role="menuitem"
        tabIndex={-1}
      >
        <Icon
          className={cx(
            "size-[17px] transition-colors duration-200",
            isActive
              ? "text-primary-600 dark:text-primary-400"
              : "text-gray-910 dark:text-gray-50",
          )}
          aria-hidden="true"
        />
        {!isCollapsed && (
          <span className="transition-opacity duration-200 ease-out">
            {name}
          </span>
        )}
        <LoadingIndicator />
      </div>
    )
  }

  return (
    <div
      className={cx(
        "group/link flex items-center gap-x-3 rounded-md px-2 py-1.5 text-sm font-medium",
        "hover:bg-gray-100 hover:dark:bg-gray-900",
        "focus:outline-none",
        "active:scale-[0.98] active:bg-gray-200 active:dark:bg-gray-800",
        "justify-start overflow-hidden transition-all duration-200 ease-out",
        isCollapsed && "pl-3.5",
        isActive && "text-primary-600 dark:text-primary-400",
        pending && "bg-gray-50 dark:bg-gray-900",
      )}
      role="menuitem"
      tabIndex={-1}
    >
      <Icon 
        className="size-[18.5px] shrink-0 transition-colors duration-200" 
        aria-hidden="true"
      />
      {!isCollapsed && (
        <span className="whitespace-nowrap transition-opacity duration-200 ease-out">
          {name}
        </span>
      )}
      <LoadingIndicator />
    </div>
  )
}
