import { RiArrowLeftSLine } from "@remixicon/react"
import { useEffect, useState } from "react"

import { navigation } from "@/config/navigation"
import { cx, focusRing } from "@/lib/utils"
import { BrandCard } from "./BrandCard"
import { MobileSidebar } from "./MobileSidebar"
import { SidebarLink } from "./SidebarLink"
import { UserProfileDesktop, UserProfileMobile } from "./UserMenu"

const COLLAPSED_KEY = "dbexam.sidebarCollapsed"

// MGeodetWEB's sidebar: brand on top, links, the user menu at the bottom, and a
// handle in the gutter that collapses it (also Ctrl+B).
export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)

  useEffect(() => {
    setIsCollapsed(localStorage.getItem(COLLAPSED_KEY) === "true")
  }, [])

  const toggle = () => {
    setIsCollapsed((previous) => {
      localStorage.setItem(COLLAPSED_KEY, String(!previous))
      return !previous
    })
  }

  // Ctrl+B / Cmd+B toggles the sidebar, except while typing in a field.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "b") return
      const target = event.target as HTMLElement | null
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return
      event.preventDefault()
      toggle()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      <nav className="sticky top-0 hidden h-screen lg:z-30 lg:flex">
        <aside
          className={cx(
            "flex flex-col transition-[width] duration-300",
            isCollapsed ? "w-20" : "w-64",
          )}
        >
          <div className="p-4 pb-2">
            <BrandCard isCollapsed={isCollapsed} />
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <ul role="list" className="space-y-0.5">
              {navigation.map((item) => (
                <li key={item.to}>
                  <SidebarLink item={item} isCollapsed={isCollapsed} />
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 pt-2">
            <UserProfileDesktop isCollapsed={isCollapsed} />
          </div>
        </aside>

        <CollapseHandle collapsed={isCollapsed} onToggle={toggle} />
      </nav>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-gray-200 bg-white px-3 sm:px-4 lg:hidden dark:border-gray-800 dark:bg-gray-950">
        <div className="min-w-0 flex-1">
          <BrandCard />
        </div>
        <div className="flex items-center gap-2">
          <UserProfileMobile />
          <MobileSidebar />
        </div>
      </header>
    </>
  )
}

// The gutter between the sidebar and the content card. The whole strip is the
// button: a grip at rest, an arrow on hover or keyboard focus.
function CollapseHandle({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const label = collapsed ? "Рашири мени" : "Собери мени"
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${label} (Ctrl+B)`}
      aria-expanded={!collapsed}
      title={`${label} (Ctrl+B)`}
      className={cx(
        "group relative mr-1 flex h-full w-3 shrink-0 cursor-pointer items-center justify-center rounded-md",
        focusRing,
      )}
    >
      <span
        className={cx(
          "h-5 w-[3px] rounded-full bg-gray-400 transition-all duration-200 motion-reduce:transition-none dark:bg-gray-600",
          collapsed
            ? "opacity-0"
            : "opacity-70 group-hover:-translate-x-1 group-hover:opacity-0 group-focus-visible:opacity-0",
        )}
        aria-hidden="true"
      />
      <RiArrowLeftSLine
        className={cx(
          "absolute size-5 text-gray-400 transition-all duration-200 group-hover:text-gray-700 motion-reduce:transition-none dark:text-gray-500 dark:group-hover:text-gray-200",
          collapsed
            ? "rotate-180 opacity-100 group-hover:translate-x-0.5"
            : "translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
        )}
        aria-hidden="true"
      />
    </button>
  )
}
