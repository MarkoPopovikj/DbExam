import { Link, type LinkProps } from "@tanstack/react-router"
import { RiArrowLeftLine } from "@remixicon/react"

import { cx, focusRing } from "@/lib/utils"

export type BackLinkTarget = Pick<LinkProps, "to" | "params" | "search">

interface BackLinkProps extends BackLinkTarget {
  /** Where it goes, e.g. "Курсеви". */
  label: string
  className?: string
}

export function BackLink({ label, className, ...target }: BackLinkProps) {
  return (
    <Link
      {...target}
      className={cx(
        // Negative margin offsets the padding so the label lines up with the title below.
        "group -ml-1.5 inline-flex items-center gap-2 rounded-lg py-1 pl-1 pr-2.5 text-sm font-medium",
        "text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50",
        "hover:bg-gray-100/80 dark:hover:bg-gray-900/60",
        focusRing,
        className,
      )}
    >
      <span
        className={cx(
          "flex size-6 shrink-0 items-center justify-center rounded-md border bg-white transition-all",
          "border-gray-200 text-gray-500 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400",
          "group-hover:-translate-x-0.5 group-hover:border-gray-300 group-hover:text-gray-900",
          "dark:group-hover:border-gray-700 dark:group-hover:text-gray-50",
          "motion-reduce:transform-none motion-reduce:transition-none",
        )}
        aria-hidden="true"
      >
        <RiArrowLeftLine className="size-3.5" />
      </span>
      {label}
    </Link>
  )
}
