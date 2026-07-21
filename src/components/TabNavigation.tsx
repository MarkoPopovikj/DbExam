"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cx } from "@/lib/utils"

const tabNavVariants: Record<"line" | "solid", string> = {
  line: "inline-flex w-full border-b border-gray-200 dark:border-gray-800",
  solid:
    "inline-flex w-full gap-1 rounded-lg bg-gray-100/90 p-1 ring-1 ring-inset ring-gray-200/60 dark:bg-gray-900/50 dark:ring-gray-800 sm:w-auto",
}

export interface TabNavigationProps extends React.ComponentPropsWithoutRef<"nav"> {
  variant?: "line" | "solid"
}

export function TabNavigation({
  className,
  variant = "line",
  ...props
}: TabNavigationProps) {
  return (
    <nav className={cx(tabNavVariants[variant], className)} {...props} />
  )
}

export interface TabNavigationLinkProps
  extends Omit<React.ComponentPropsWithoutRef<"a">, "active"> {
  asChild?: boolean
  active?: boolean
}

export const TabNavigationLink = React.forwardRef<
  HTMLAnchorElement,
  TabNavigationLinkProps
>(({ className, asChild, active, children, ...props }, ref) => {
  const Comp = asChild ? Slot : "a"
  return (
    <Comp
      ref={ref}
      className={cx(
        "relative inline-flex min-h-9 min-w-0 select-none items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-950",
        active
          ? "bg-white text-gray-900 shadow-sm dark:bg-gray-950 dark:text-gray-100"
          : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200",
        className,
      )}
      aria-current={active ? "page" : undefined}
      data-state={active ? "active" : "inactive"}
      {...props}
    >
      {children}
    </Comp>
  )
})
TabNavigationLink.displayName = "TabNavigationLink"
