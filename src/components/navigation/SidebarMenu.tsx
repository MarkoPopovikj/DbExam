import { SidebarGroup, SidebarLink } from "src/config/navigation"
import { usePathname } from "next/navigation"
import { memo, useCallback, useEffect, useMemo, useState } from "react"
import { LinkWithStatus } from "./LinkWithStatus"
import { SidebarMenuGroup } from "./SidebarMenuGroup"

interface SidebarMenuProps {
  isCollapsed: boolean
  items: (SidebarLink | SidebarGroup)[]
  userRole?: string
  isLoading?: boolean
}

const VIRTUAL_SCROLL_CONFIG = {
  ITEM_HEIGHT: 40,
  CONTAINER_HEIGHT: 400,
  VIRTUALIZATION_THRESHOLD: 20,
  BUFFER_SIZE: 5,
} as const

export const SidebarMenu = memo(function SidebarMenu({
  isCollapsed,
  items,
  userRole,
  isLoading,
}: SidebarMenuProps) {
  const pathname = usePathname()
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 50 })

  const isActive = useCallback((href: string): boolean => {
    if (pathname === href) return true
    
    const hrefWithSlash = href + "/"
    
    if (href === "/employees/overview") {
      return (
        pathname.startsWith("/employees/") &&
        !pathname.startsWith("/employees/inspections") &&
        !pathname.startsWith("/employees/tickets")
      )
    }

    if (href === "/employees/tickets") {
      return pathname === "/employees/tickets"
    }

    if (href === "/financials/memberships") {
      return pathname.startsWith("/financials/memberships")
    }

    if (href === "/documents/overview") {
      return pathname.startsWith("/documents/")
    }

    if (href === "/passes/overview") {
      return pathname.startsWith("/passes/")
    }

    return pathname.startsWith(hrefWithSlash)
  }, [pathname])

  const isGroup = useCallback((item: SidebarLink | SidebarGroup): item is SidebarGroup => {
    return "items" in item
  }, [])

  const isItemVisible = useCallback((item: SidebarLink | SidebarGroup): boolean => {
    if (!item.roles?.length) return true
    if (isLoading) return false
    
    return userRole ? item.roles.includes(userRole) : false
  }, [isLoading, userRole])

  const filteredAndSortedItems = useMemo(() => {
    return items.filter(isItemVisible)
  }, [items, isItemVisible])

  useEffect(() => {
    const itemCount = filteredAndSortedItems.length
    
    if (itemCount <= VIRTUAL_SCROLL_CONFIG.VIRTUALIZATION_THRESHOLD) {
      setVisibleRange({ start: 0, end: itemCount })
      return
    }

    const scrollTop = 0
    const itemsPerView = Math.ceil(VIRTUAL_SCROLL_CONFIG.CONTAINER_HEIGHT / VIRTUAL_SCROLL_CONFIG.ITEM_HEIGHT)
    const start = Math.floor(scrollTop / VIRTUAL_SCROLL_CONFIG.ITEM_HEIGHT)
    const end = Math.min(start + itemsPerView + VIRTUAL_SCROLL_CONFIG.BUFFER_SIZE, itemCount)
    
    setVisibleRange({ start, end })
  }, [filteredAndSortedItems.length])

  const visibleItems = useMemo(() => {
    const itemCount = filteredAndSortedItems.length
    if (itemCount <= VIRTUAL_SCROLL_CONFIG.VIRTUALIZATION_THRESHOLD) {
      return filteredAndSortedItems
    }
    return filteredAndSortedItems.slice(visibleRange.start, visibleRange.end)
  }, [filteredAndSortedItems, visibleRange])

  const renderMenuItem = useCallback((item: SidebarLink | SidebarGroup) => {
    if (isGroup(item)) {
      return (
        <SidebarMenuGroup
          key={item.name}
          group={item}
          isCollapsed={isCollapsed}
          isActive={isActive}
          storageKey={`group-${item.name}`}
          userRole={userRole}
        />
      )
    }

    return (
      <li key={item.name}>
        <LinkWithStatus
          href={item.href}
          icon={item.icon}
          name={item.name}
          isActive={isActive(item.href)}
          isCollapsed={isCollapsed}
        />
      </li>
    )
  }, [isGroup, isCollapsed, isActive, userRole])

  const renderedItems = useMemo(() => {
    return visibleItems.map(renderMenuItem)
  }, [visibleItems, renderMenuItem])

  return (
    <ul 
      role="list" 
      className="space-y-0.5 transition-all duration-200 ease-in-out"
      aria-label="Main navigation menu"
    >
      {renderedItems}
    </ul>
  )
})
