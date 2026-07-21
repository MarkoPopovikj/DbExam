"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

import { navigation, type SidebarGroup, type SidebarLink } from "@/config/navigation"
import { cx } from "@/lib/utils"
import { Button } from "../Button"
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../Drawer"
import { RiMenuLine } from "@remixicon/react"

export default function MobileSidebar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  const renderLink = (item: SidebarLink, isNested = false) => {
    const active = isActive(item.href)
    const Icon = item.icon

    return (
      <Link
        key={item.name}
        href={item.href}
        onClick={() => setOpen(false)}
        aria-current={active ? "page" : undefined}
        className={cx(
          "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
          isNested && "ml-8 min-h-10",
          active
            ? "bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300"
            : "text-gray-700 hover:bg-gray-100 hover:text-gray-950 dark:text-gray-300 dark:hover:bg-gray-900 dark:hover:text-gray-50",
        )}
      >
        <Icon className="size-5 shrink-0" aria-hidden="true" />
        <span className="truncate">{item.name}</span>
      </Link>
    )
  }

  const renderItem = (item: SidebarLink | SidebarGroup) => {
    if ("items" in item) {
      const Icon = item.icon

      return (
        <div key={item.name} className="space-y-1">
          <div className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold text-gray-950 dark:text-gray-50">
            <Icon className="size-5 shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />
            <span className="truncate">{item.name}</span>
          </div>
          <div className="space-y-1">
            {item.items.map((child) =>
              "items" in child ? renderItem(child) : renderLink(child, true),
            )}
          </div>
        </div>
      )
    }

    return renderLink(item)
  }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="ghost"
          aria-label="Open navigation"
          className="group flex min-h-[44px] touch-manipulation select-none items-center rounded-md p-2 text-sm font-medium hover:bg-gray-100 data-[state=open]:bg-gray-100 data-[state=open]:bg-gray-400/10 hover:dark:bg-gray-400/10"
        >
          <RiMenuLine className="size-6 shrink-0 sm:size-5" aria-hidden="true" />
        </Button>
      </DrawerTrigger>
      <DrawerContent className="w-[min(94vw,24rem)] sm:max-w-sm">
        <DrawerHeader>
          <DrawerTitle>DbExam</DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="px-0">
          <nav className="space-y-1" aria-label="Mobile navigation">
            {navigation.map(renderItem)}
          </nav>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  )
}
