import type { ReactNode } from "react"

import { BackLink, type BackLinkTarget } from "@/components/BackLink"
import { cx } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  subtitle?: string
  /** Where the back link goes. Omit to hide it. */
  back?: BackLinkTarget & { label: string }
  /** The page's main action on the right, e.g. the "Нов курс" button. */
  actions?: ReactNode
}

// Title on the left, action on the right, as on MGeodetWEB's list pages.
export function PageHeader({ title, subtitle, back, actions }: PageHeaderProps) {
  return (
    <div className="mb-4">
      {back && <BackLink {...back} />}
      <div
        className={cx(
          "flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between",
          back && "mt-4",
        )}
      >
        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}
