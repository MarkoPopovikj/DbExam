import { Link } from "@tanstack/react-router"

import { cx } from "@/lib/utils"

// The card at the top of the sidebar, in the place of MGeodetWEB's
// UserIdentityCard. /v1/users/me returns no name, so it shows the app instead.
export function BrandCard({ isCollapsed }: { isCollapsed?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="DbExam, почетна"
      className={cx(
        "flex h-12 w-full items-center gap-x-2.5 rounded-md border border-gray-200 bg-white p-2 text-sm shadow-sm transition-all hover:opacity-90 dark:border-gray-800 dark:bg-gray-950",
        isCollapsed ? "justify-center" : "px-3",
      )}
    >
      <img src="/db.png" alt="" className="size-8 shrink-0 rounded-md object-contain" />
      {!isCollapsed && (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-50">
            DbExam
          </p>
          <p className="truncate text-xs text-gray-500">Администрација</p>
        </div>
      )}
    </Link>
  )
}
