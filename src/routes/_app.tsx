import {
  Outlet,
  createFileRoute,
  useLocation,
  useNavigate,
} from "@tanstack/react-router"
import { RiLockLine } from "@remixicon/react"
import { useEffect } from "react"

import { AuthBrandMark, AuthLayout } from "@/components/auth/AuthLayout"
import { Button } from "@/components/Button"
import { NotFound } from "@/components/NotFound"
import { Skeleton } from "@/components/Skeleton"
import { Sidebar } from "@/components/navigation/Sidebar"
import { useAuth } from "@/providers/auth-provider"

// Pathless layout, as in Eozs: the sidebar shell around every signed-in page,
// and the gate that sends visitors without a session to /login.
export const Route = createFileRoute("/_app")({
  component: AppLayout,
  // An unknown URL keeps the shell around the 404.
  notFoundComponent: NotFound,
})

function AppLayout() {
  const { status, user, logout } = useAuth()
  const navigate = useNavigate()
  const href = useLocation({ select: (location) => location.href })
  const pathname = useLocation({ select: (location) => location.pathname })

  // The session is known only after /me answers, so the redirect waits for it.
  // Otherwise every reload would bounce a signed-in user to /login.
  useEffect(() => {
    if (status !== "anonymous") return
    // This layout stays mounted for a moment while the address is already
    // /login. Redirecting again would wrap returnTo around itself on every pass.
    if (pathname === "/login") return
    navigate({
      to: "/login",
      search: href === "/" ? {} : { returnTo: href },
      replace: true,
    })
  }, [status, href, pathname, navigate])

  if (status !== "authenticated" || !user) return <ShellSkeleton />

  // These are the professor's pages. The API does not split roles on them yet,
  // so the app keeps students out until their own screens exist.
  if (user.role !== "ADMIN") {
    return (
      <AuthLayout>
        <AuthBrandMark />
        <span className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-500/10 dark:bg-gray-800 dark:text-gray-300">
          <RiLockLine className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-gray-900 dark:text-gray-50">
          Немате пристап
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Овие страници се за администратори. Студентскиот дел сè уште не е готов.
        </p>
        <Button
          variant="secondary"
          className="mt-8 h-12 w-full rounded-[10px] text-[15px] font-semibold"
          onClick={() => {
            logout()
            navigate({ to: "/login", replace: true })
          }}
        >
          Одјави се
        </Button>
      </AuthLayout>
    )
  }

  return (
    <div className="min-h-[100svh] bg-white lg:flex lg:h-screen lg:overflow-hidden lg:bg-gray-50 dark:bg-gray-950 dark:lg:bg-black">
      <Sidebar />
      {/* Floating content card: the gray shell wraps it on three sides from lg up. */}
      <main className="min-w-0 flex-1 lg:py-2 lg:pr-2">
        <div className="custom-scroll min-h-full overflow-x-hidden bg-white lg:h-full lg:overflow-y-auto lg:rounded-2xl lg:shadow-sm lg:ring-1 lg:ring-gray-200/70 dark:bg-gray-950 dark:lg:ring-gray-800">
          <div className="mx-auto w-full max-w-screen-xl px-4 py-5 sm:px-6 sm:py-8 lg:px-12 lg:py-7">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  )
}

function ShellSkeleton() {
  return (
    <div className="flex min-h-[100svh] bg-white lg:h-screen lg:bg-gray-50 dark:bg-gray-950 dark:lg:bg-black">
      <div className="hidden w-64 flex-col gap-4 p-4 lg:flex">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
      <div className="flex-1 lg:py-2 lg:pr-2">
        <div className="h-full bg-white p-8 lg:rounded-2xl lg:ring-1 lg:ring-gray-200/70 dark:bg-gray-950 dark:lg:ring-gray-800">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="mt-3 h-4 w-72" />
        </div>
      </div>
    </div>
  )
}
