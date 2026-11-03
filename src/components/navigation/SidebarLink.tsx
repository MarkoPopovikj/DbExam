import { Link, useLocation } from "@tanstack/react-router"

import type { SidebarLink as SidebarLinkItem } from "@/config/navigation"
import { cx } from "@/lib/utils"

// MGeodetWEB's LinkWithStatus: a white pill for the active page. Active also
// covers every page below the link, e.g. a course under "Курсеви".
export function SidebarLink({
  item,
  isCollapsed,
  onNavigate,
}: {
  item: SidebarLinkItem
  isCollapsed: boolean
  onNavigate?: () => void
}) {
  const pathname = useLocation({ select: (location) => location.pathname })
  const isActive = pathname === item.to || pathname.startsWith(`${item.to}/`)
  const Icon = item.icon

  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      aria-label={isCollapsed ? item.name : undefined}
      className={cx(
        "group/link relative flex items-center gap-x-3 rounded-md px-2 py-2 text-sm font-medium",
        isActive
          ? "bg-white text-gray-900 shadow-sm ring-1 ring-gray-200/70 dark:bg-gray-900 dark:text-gray-50 dark:ring-gray-800"
          : "text-gray-600 hover:bg-gray-200/60 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-gray-100",
        "focus:outline-none active:scale-[0.98]",
        "justify-start overflow-hidden transition-all duration-200 ease-out",
        isCollapsed && "pl-3.5",
      )}
    >
      <Icon
        className={cx(
          "size-[18.5px] shrink-0 transition-colors duration-200",
          isActive
            ? "text-primary-600 dark:text-primary-400"
            : "text-gray-400 dark:text-gray-500",
        )}
        aria-hidden="true"
      />
      {!isCollapsed && <span className="whitespace-nowrap">{item.name}</span>}
    </Link>
  )
}
