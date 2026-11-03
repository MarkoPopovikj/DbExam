import { RiMenuLine } from "@remixicon/react"
import { useState } from "react"

import { Button } from "@/components/Button"
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/Drawer"
import { navigation } from "@/config/navigation"
import { SidebarLink } from "./SidebarLink"

export function MobileSidebar() {
  const [open, setOpen] = useState(false)

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="ghost"
          aria-label="Отвори навигација"
          className="group flex min-h-[44px] touch-manipulation select-none items-center rounded-md p-2 text-sm font-medium hover:bg-gray-100 data-[state=open]:bg-gray-100 hover:dark:bg-gray-400/10"
        >
          <RiMenuLine className="size-6 shrink-0 sm:size-5" aria-hidden="true" />
        </Button>
      </DrawerTrigger>
      <DrawerContent className="w-[min(94vw,24rem)] sm:max-w-sm">
        <DrawerHeader>
          <DrawerTitle>DbExam</DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="px-0">
          <nav className="space-y-1" aria-label="Навигација">
            {navigation.map((item) => (
              <SidebarLink
                key={item.to}
                item={item}
                isCollapsed={false}
                onNavigate={() => setOpen(false)}
              />
            ))}
          </nav>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  )
}
