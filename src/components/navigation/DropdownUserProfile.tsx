"use client"

import { Button } from "@/components/Button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/Dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSubMenu,
  DropdownMenuSubMenuContent,
  DropdownMenuSubMenuTrigger,
  DropdownMenuTrigger,
} from "@/components/Dropdown"
import { api } from "@/lib/api"
import {
  RiComputerLine,
  RiMoonLine,
  RiSunLine,
} from "@remixicon/react"
import { useTheme } from "next-themes"
import { useCallback, useEffect, useState } from "react"
import { LogoutConfirmationModal } from "./LogoutConfirmationModal"

export type DropdownUserProfileProps = {
  children: React.ReactNode
  align?: "center" | "start" | "end"
}

const PANEL_VERSION = "0.0.1"

export function DropdownUserProfile({
                                      children,
                                      align = "start",
                                    }: DropdownUserProfileProps) {
  const [mounted, setMounted] = useState(false)
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isVersionDialogOpen, setIsVersionDialogOpen] = useState(false)
  const { theme, setTheme } = useTheme()

  const handleLogoutClick = () => {
    setIsLogoutModalOpen(true)
  }

  const handleLogoutConfirm = async () => {
    setIsLoggingOut(true)
    try {
      await api.auth.logout()
    } catch (error) {
      console.error("Logout error:", error)
      setIsLoggingOut(false)
    }
  }

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    // Handle Escape key to close dropdown
    if (event.key === 'Escape') {
      const trigger = document.querySelector('[data-radix-collection-item]') as HTMLElement
      trigger?.focus()
    }
  }, [])

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          asChild
          aria-haspopup="menu"
          aria-expanded="false"
        >
          {children}
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align={align}
          role="menu"
          aria-label="User profile settings menu"
          onKeyDown={handleKeyDown}
          tabIndex={-1}
        >
          <DropdownMenuLabel role="menuitem">Поставки</DropdownMenuLabel>

          <DropdownMenuGroup role="group" aria-label="Appearance settings">
            <DropdownMenuSubMenu>
              <DropdownMenuSubMenuTrigger
                aria-label="Theme selection submenu"
                aria-haspopup="menu"
                tabIndex={0}
              >
                Тема
              </DropdownMenuSubMenuTrigger>
              <DropdownMenuSubMenuContent
                role="menu"
                aria-label="Theme options"
                tabIndex={-1}
              >
                <DropdownMenuRadioGroup
                  value={theme}
                  onValueChange={(value) => {
                    setTheme(value)
                    document.cookie = `theme=${value}; max-age=${60 * 60 * 24 * 365}; path=/; samesite=lax${process.env.NODE_ENV === "production" ? "; secure" : ""}`
                  }}
                  role="radiogroup"
                  aria-label="Select theme preference"
                  tabIndex={0}
                >
                  <DropdownMenuRadioItem
                    value="light"
                    iconType="check"
                    role="menuitemradio"
                    aria-checked={theme === "light"}
                    tabIndex={0}
                  >
                    <RiSunLine className="size-4 shrink-0" aria-hidden="true" />
                    Светло
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem
                    value="dark"
                    iconType="check"
                    role="menuitemradio"
                    aria-checked={theme === "dark"}
                    tabIndex={0}
                  >
                    <RiMoonLine className="size-4 shrink-0" aria-hidden="true" />
                    Темно
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem
                    value="system"
                    iconType="check"
                    role="menuitemradio"
                    aria-checked={theme === "system"}
                    tabIndex={0}
                  >
                    <RiComputerLine
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    Системска тема
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubMenuContent>
            </DropdownMenuSubMenu>
          </DropdownMenuGroup>

          <DropdownMenuSeparator aria-hidden="true" />

          <DropdownMenuGroup role="group" aria-label="Applocation information">
            <DropdownMenuItem
              role="menuitem"
              aria-label="Applicaion version information"
              tabIndex={0}
              onClick={() => setIsVersionDialogOpen(true)}
            >
              Апликациска верзија
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator aria-hidden="true" />

          <DropdownMenuGroup role="group" aria-label="Account actions">
            <DropdownMenuItem
              onClick={handleLogoutClick}
              role="menuitem"
              aria-label="Sign out of account"
              tabIndex={0}
            >
              Одјава
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <LogoutConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogoutConfirm}
        isLoading={isLoggingOut}
      />

      <Dialog open={isVersionDialogOpen} onOpenChange={setIsVersionDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Апликациска верзија</DialogTitle>
            <DialogDescription>
              Информации за моменталната верзија на апликацијата.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-md border border-gray-200 p-3 dark:border-gray-800">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Верзија
              </span>
                <span className="text-sm font-mono text-gray-900 dark:text-gray-100">
                {PANEL_VERSION}
              </span>
              </div>
              <div className="flex items-center justify-between rounded-md border border-gray-200 p-3 dark:border-gray-800">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Име на апликација
              </span>
                <span className="text-sm text-gray-900 dark:text-gray-100">
                DbExam
              </span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setIsVersionDialogOpen(false)}>
              Затвори
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
