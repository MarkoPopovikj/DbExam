import { useNavigate } from "@tanstack/react-router"
import {
  RiComputerLine,
  RiLogoutBoxLine,
  RiMoonLine,
  RiMore2Fill,
  RiSunLine,
} from "@remixicon/react"
import { useState, type ReactNode } from "react"

import { Button } from "@/components/Button"
import { ConfirmDialog } from "@/components/ConfirmDialog"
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
import type { UserRole } from "@/lib/api/types/auth"
import { cx, focusRing } from "@/lib/utils"
import { useAuth } from "@/providers/auth-provider"
import { useTheme, type Theme } from "@/providers/theme-provider"

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Администратор",
  STUDENT: "Студент",
}

// MGeodetWEB's DropdownUserProfile: the theme and sign-out.
function UserMenu({
  children,
  align = "start",
}: {
  children: ReactNode
  align?: "start" | "end"
}) {
  const { logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const [isLogoutOpen, setIsLogoutOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent align={align}>
          <DropdownMenuLabel>Поставки</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuSubMenu>
              <DropdownMenuSubMenuTrigger>Тема</DropdownMenuSubMenuTrigger>
              <DropdownMenuSubMenuContent>
                <DropdownMenuRadioGroup
                  value={theme}
                  onValueChange={(value) => setTheme(value as Theme)}
                >
                  <DropdownMenuRadioItem value="light" iconType="check">
                    <RiSunLine className="size-4 shrink-0" aria-hidden="true" />
                    Светло
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="dark" iconType="check">
                    <RiMoonLine className="size-4 shrink-0" aria-hidden="true" />
                    Темно
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="system" iconType="check">
                    <RiComputerLine className="size-4 shrink-0" aria-hidden="true" />
                    Системска тема
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubMenuContent>
            </DropdownMenuSubMenu>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setIsLogoutOpen(true)}>Одјава</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={isLogoutOpen}
        onOpenChange={setIsLogoutOpen}
        title="Одјава?"
        description="Ќе бидете одјавени и пренасочени кон најавата."
        confirmLabel="Одјави се"
        tone="neutral"
        icon={RiLogoutBoxLine}
        onConfirm={() => {
          setIsLogoutOpen(false)
          logout()
          navigate({ to: "/login", replace: true })
        }}
      />
    </>
  )
}

function RoleAvatar({ className }: { className?: string }) {
  const { user } = useAuth()
  return (
    <div
      className={cx(
        "flex shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-[10px] font-bold text-gray-500 dark:border-gray-800 dark:bg-gray-800",
        className,
      )}
      aria-hidden="true"
    >
      {user?.role === "STUDENT" ? "СТ" : "АД"}
    </div>
  )
}

export function UserProfileDesktop({ isCollapsed }: { isCollapsed?: boolean }) {
  const { user } = useAuth()
  return (
    <UserMenu>
      <Button
        variant="ghost"
        className={cx(
          focusRing,
          "group flex h-12 w-full items-center justify-between rounded-md p-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-200/60 dark:text-gray-100 dark:hover:bg-gray-900",
          isCollapsed && "justify-center",
        )}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <RoleAvatar className="size-8" />
          {!isCollapsed && (
            <div className="flex flex-col items-start truncate">
              <span className="truncate text-sm font-semibold">
                {user ? ROLE_LABELS[user.role] : ""}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-gray-500">
                Поставки
              </span>
            </div>
          )}
        </div>
        {!isCollapsed && (
          <RiMore2Fill className="size-4 shrink-0 text-gray-400 group-hover:text-gray-600" />
        )}
      </Button>
    </UserMenu>
  )
}

export function UserProfileMobile() {
  return (
    <UserMenu align="end">
      <Button
        variant="ghost"
        aria-label="Поставки"
        className="size-10 overflow-hidden rounded-full border border-gray-200 p-0 dark:border-gray-800"
      >
        <RoleAvatar className="size-full border-0 text-xs" />
      </Button>
    </UserMenu>
  )
}
