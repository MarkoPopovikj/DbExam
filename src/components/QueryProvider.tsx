"use client"

import { RiRefreshLine, RiSignalWifiErrorLine } from "@remixicon/react"
import {
  QueryClient,
  QueryClientProvider,
  onlineManager,
} from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import type { ReactNode } from "react"
import { useEffect, useState } from "react"

interface ProvidersProps {
  children: ReactNode
}

export default function QueryProvider({ children }: ProvidersProps) {
  const [isOffline, setIsOffline] = useState(false)
  const [queryClient] = useState(() => new QueryClient())

  useEffect(() => {
    const updateOnlineStatus = () => {
      const online = typeof navigator !== "undefined" && navigator.onLine
      setIsOffline(!online)
      onlineManager.setOnline(online)
    }

    updateOnlineStatus()

    window.addEventListener("online", updateOnlineStatus)
    window.addEventListener("offline", updateOnlineStatus)

    return () => {
      window.removeEventListener("online", updateOnlineStatus)
      window.removeEventListener("offline", updateOnlineStatus)
    }
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />

      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-md transition-all duration-500 ${
          isOffline
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <div className="mx-4 max-w-sm w-full">
          <div className="relative overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-700">
            <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-50 dark:from-gray-800/50 dark:to-gray-800/50" />
            <div className="relative p-8 text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-gray-100 to-primary-100 dark:from-gray-800/60 dark:to-primary-900/30">
                <RiSignalWifiErrorLine className="h-10 w-10 text-gray-600 dark:text-gray-400" />
              </div>
              <h3 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">
                Нема интернет конекција
              </h3>
              <p className="mb-6 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                Проверете ја интернет конекцијата и обидете се повторно. Некои функции можеби нема да работат додека врската не се воспостави повторно.
              </p>
              <div className="flex items-center justify-center gap-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-gray-500 animate-pulse" />
                  <span>Офлајн</span>
                </div>
                <div className="h-4 w-px bg-gray-300 dark:bg-gray-600" />
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary-400 animate-pulse" />
                  <span>Се чека конекција...</span>
                </div>
              </div>
              <button
                onClick={() => window.location.reload()}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
              >
                <RiRefreshLine className="h-4 w-4" />
                Обиди се повторно
              </button>
            </div>
            <div className="h-2 bg-gradient-to-r from-gray-400 via-primary-500 to-gray-400 animate-pulse" />
          </div>
        </div>
      </div>
    </QueryClientProvider>
  )
}
