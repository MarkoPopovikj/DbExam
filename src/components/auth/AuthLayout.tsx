import { RiErrorWarningLine } from "@remixicon/react"
import type { ReactNode } from "react"

import authBackground from "@/assets/auth-background.jpg"

// MGeodetWEB's frame for the signed-out screens: gray from lg up, the photo and
// the form in floating cards.
export function AuthLayout({ children }: { children: ReactNode }) {
  const year = new Date().getFullYear()

  return (
    <div className="flex min-h-[100svh] bg-white lg:h-screen lg:gap-2 lg:bg-gray-50 lg:p-2 dark:bg-gray-950 dark:lg:bg-black">
      <aside className="relative hidden overflow-hidden rounded-2xl lg:block lg:w-[44%] xl:w-1/2">
        <img
          src={authBackground}
          alt=""
          className="pointer-events-none absolute inset-0 size-full select-none object-cover"
        />
        {/* Darkens the top for the brand and the bottom for the headline. */}
        <div
          className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-black/60 via-black/20 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-transparent from-40% via-black/40 via-65% to-black/85"
          aria-hidden="true"
        />

        <div className="relative flex h-full flex-col justify-between p-8 xl:p-10">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-white shadow-[0_4px_16px_rgba(0,0,0,.25)]">
              <img src="/db.png" alt="" className="size-7 object-contain" />
            </span>
            <span className="text-base font-semibold text-white">DbExam</span>
          </div>

          <div className="text-white">
            <p className="max-w-[480px] text-balance text-4xl font-semibold leading-[1.1] tracking-[-0.02em] xl:text-5xl">
              Испитите по бази на податоци на едно место.
            </p>
            <p className="mt-4 max-w-[440px] text-[15px] leading-relaxed text-white/80">
              Курсеви, испити, задачи и податочни множества за професорите.
            </p>
            <p className="mt-8 text-xs text-white/60">© {year} DbExam</p>
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col bg-white lg:rounded-2xl lg:shadow-sm lg:ring-1 lg:ring-gray-200/70 dark:bg-gray-950 dark:lg:ring-gray-800">
        <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
          <div className="w-full max-w-sm">{children}</div>
        </div>

        {/* The photo panel carries the copyright from lg up. */}
        <p className="p-4 text-center text-xs text-gray-500 sm:p-6 lg:hidden">© {year} DbExam</p>
      </main>
    </div>
  )
}

// Brand for narrow screens, where the photo panel is hidden.
export function AuthBrandMark() {
  return (
    <div className="mb-8 flex items-center gap-3 lg:hidden">
      <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-b from-white to-gray-100 shadow-sm ring-1 ring-gray-200/70 dark:ring-gray-800">
        <img src="/db.png" alt="" className="size-6 object-contain" />
      </span>
      <span className="text-sm font-semibold text-gray-900 dark:text-gray-50">DbExam</span>
    </div>
  )
}

// Input look shared by the auth forms: taller, rounder, softer focus ring.
export const authInputClassName =
  "h-12 rounded-[10px] pl-3.5 sm:text-[15px] focus:ring-4 focus:ring-primary-500/15"

export function AuthErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
    >
      <RiErrorWarningLine className="mt-px size-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}
