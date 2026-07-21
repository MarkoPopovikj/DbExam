import { cx } from "@/lib/utils"
import type { HTMLAttributes } from "react"

export function Skeleton({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx(
        "relative isolate overflow-hidden rounded-md bg-gray-200 dark:bg-gray-800",
        className,
      )}
      {...props}
    >
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-gray-300/40 to-transparent dark:via-gray-400/20" />
    </div>
  )
}
