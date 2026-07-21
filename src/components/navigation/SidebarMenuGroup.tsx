"use client"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@radix-ui/react-collapsible"
import { RiArrowDownSLine } from "@remixicon/react"
import { memo, useCallback, useMemo } from "react"

import { SidebarGroup, SidebarLink } from "@/config/navigation"
import { cx } from "@/lib/utils"
import { LinkWithStatus } from "./LinkWithStatus"
import { useSidebarStore } from "@/lib/stores/sidebarStore"

export const SidebarMenuGroup = memo(function SidebarMenuGroup({
                                                                 group,
                                                                 isCollapsed,
                                                                 storageKey,
                                                                 isActive,
                                                                 userRole,
                                                               }: {
  group: SidebarGroup
  isCollapsed: boolean
  storageKey: string
  isActive: (href: string) => boolean
  userRole?: string
}) {
  const { expandedGroups, toggleGroupExpansion } = useSidebarStore()

  const isOpen = expandedGroups[group.name] ?? true

  const isGroup = useCallback((item: SidebarLink | SidebarGroup): item is SidebarGroup =>
    "items" in item, [])

  const isItemVisible = useCallback((item: SidebarLink | SidebarGroup): boolean => {
    if (!item.roles || item.roles.length === 0) return true
    return userRole ? item.roles.includes(userRole) : false
  }, [userRole])

  const filteredItems = useMemo(() => {
    return group.items.filter(isItemVisible)
  }, [group.items, isItemVisible])

  const triggerClassName = useMemo(() => cx(
    "group flex w-full items-center gap-x-3 rounded-md px-2 py-1.5 text-sm font-medium",
    "hover:bg-gray-100 hover:dark:bg-gray-900",
    "focus:outline-none",
    "active:scale-[0.98] active:bg-gray-200 active:dark:bg-gray-800",
    isOpen && "bg-gray-50 dark:bg-gray-900",
    "transition-all duration-200 ease-out",
    isCollapsed ? "justify-start pl-3.5" : "pl-2",
    "touch-manipulation",
    "select-none",
  ), [isOpen, isCollapsed])

  const contentClassName = useMemo(() => cx(
    "relative mt-1 space-y-0.5 overflow-hidden",
    "data-[state=closed]:animate-collapseUp data-[state=closed]:duration-200",
    "data-[state=open]:animate-collapseDown data-[state=open]:duration-200",
    "before:absolute before:bottom-2 before:left-3.5 before:top-2 before:w-px before:bg-gray-200 before:dark:bg-gray-800",
    "before:transition-opacity before:duration-200",
    "touch-manipulation",
    "transition-all duration-200 ease-out",
    isCollapsed ? "mt-0.5 pl-0 before:hidden" : "pl-6",
  ), [isCollapsed])

  const listClassName = useMemo(() => cx("space-y-0.5", isCollapsed && "space-y-1"), [isCollapsed])

  const handleToggle = useCallback(() => {
    toggleGroupExpansion(group.name)
  }, [toggleGroupExpansion, group.name])

  return (
    <Collapsible open={isOpen} onOpenChange={handleToggle} suppressHydrationWarning>
      <li className="pt-0.5">
        <CollapsibleTrigger asChild>
          <button
            className={triggerClassName}
            aria-expanded={isOpen}
            aria-controls={`group-${group.name}`}
            aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${group.name} menu`}
            type="button"
          >
            <group.icon
              className="size-[18.5px] shrink-0"
              aria-hidden="true"
            />
            {!isCollapsed && (
              <>
                <span className="whitespace-nowrap">{group.name}</span>
                <RiArrowDownSLine
                  className={cx(
                    "ml-auto size-4 shrink-0 opacity-60 transition-transform duration-200 ease-out",
                    isOpen ? "rotate-180" : "rotate-0",
                  )}
                  aria-hidden="true"
                />
              </>
            )}
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent
          className={contentClassName}
          id={`group-${group.name}`}
          role="region"
          aria-label={`${group.name} submenu`}
        >
          <ul role="list" className={listClassName}>
            {filteredItems.map((sub) =>
              isGroup(sub) ? (
                <SidebarMenuGroup
                  key={sub.name}
                  group={sub}
                  isCollapsed={isCollapsed}
                  storageKey={`${storageKey}-${sub.name}`}
                  isActive={isActive}
                  userRole={userRole}
                />
              ) : (
                <li key={sub.name}>
                  <LinkWithStatus
                    href={sub.href}
                    icon={sub.icon}
                    name={sub.name}
                    isActive={isActive(sub.href)}
                    isCollapsed={isCollapsed}
                    isNested={true}
                  />
                </li>
              ),
            )}
          </ul>
        </CollapsibleContent>
      </li>
    </Collapsible>
  )
})