"use client"

import { RiArrowLeftSLine } from "@remixicon/react"
import { setCookie } from "cookies-next"
import { useState } from "react"
import dynamic from "next/dynamic"

import { navigation } from "@/config/navigation"
import { cx } from "@/lib/utils"
import { SidebarSkeleton } from "./SidebarSkeleton"
import MobileSidebar from "./MobileSidebar"
import {
  UserIdentityCardDesktop,
  UserIdentityCardMobile,
} from "./UserIdentityCard"

const SidebarMenu = dynamic(
  () => import("./SidebarMenu").then((mod) => ({ default: mod.SidebarMenu })),
  { loading: () => <SidebarSkeleton isLoading={true} /> },
)

const UserProfileDesktop = dynamic(
  () =>
    import("./UserProfile").then((mod) => ({
      default: mod.UserProfileDesktop,
    })),
  {
    loading: () => (
      <div className="h-12 w-full animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
    ),
  },
)

const UserProfileMobile = dynamic(
  () =>
    import("./UserProfile").then((mod) => ({ default: mod.UserProfileMobile })),
  {
    loading: () => (
      <div className="h-10 w-10 animate-pulse rounded-full bg-gray-100 dark:bg-gray-800" />
    ),
  },
)

export function Sidebar({ initialCollapsed }: { initialCollapsed?: boolean }) {
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed || false)

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const next = !prev
      setCookie("sidebarCollapsed", next.toString(), {
        maxAge: 30 * 24 * 60 * 60,
      })
      return next
    })
  }

  return (
    <>
      <nav className="sticky top-0 hidden h-screen border-r border-gray-200 lg:z-30 lg:flex dark:border-gray-800">
        <aside
          className={cx(
            "flex flex-col bg-white transition-[width] duration-300 dark:bg-gray-950",
            isCollapsed ? "w-20" : "w-64",
          )}
        >
          <div className="border-b border-gray-100 p-4 dark:border-gray-900">
            <UserIdentityCardDesktop isCollapsed={isCollapsed} />
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <SidebarMenu isCollapsed={isCollapsed} items={navigation} />
          </div>

          <div className="border-t border-gray-100 p-4 dark:border-gray-900">
            <UserProfileDesktop isCollapsed={isCollapsed} />
          </div>
        </aside>

        <div className="group relative flex h-full items-center">
          <button
            onClick={toggleSidebar}
            className={cx(
              "absolute -left-4 z-50 flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm transition-transform hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950",
              isCollapsed && "rotate-180",
            )}
          >
            <RiArrowLeftSLine className="size-5 text-gray-500" />
          </button>
        </div>
      </nav>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-gray-200 bg-white px-3 sm:px-4 lg:hidden dark:border-gray-800 dark:bg-gray-950">
        <div className="min-w-0 flex-1">
          <UserIdentityCardMobile />
        </div>
        <div className="flex items-center gap-2">
          <UserProfileMobile />
          <MobileSidebar />
        </div>
      </header>
    </>
  )
}
