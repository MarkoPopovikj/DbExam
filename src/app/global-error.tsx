"use client"

import { inter } from "./fonts"

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const isNavigationError =
    error.message?.includes("Loading chunk") ||
    error.message?.includes("ChunkLoadError") ||
    error.message?.includes("Loading CSS chunk") ||
    error.message?.includes("Loading module") ||
    error.message?.includes("Failed to fetch") ||
    error.message?.includes("NetworkError") ||
    error.message?.includes("AbortError") ||
    error.name === "ChunkLoadError" ||
    error.name === "AbortError"

  if (isNavigationError) {
    if (typeof window !== "undefined") {
      window.location.reload()
    }
    return null
  }

  return (
    <html lang="mk" className={inter.variable}>
      <body
        className="min-h-screen overflow-y-hidden antialiased selection:bg-primary-100 selection:text-primary-800 dark:bg-gray-950"
        style={{ fontFamily: "var(--font-inter), Inter, system-ui, sans-serif" }}
        suppressHydrationWarning
      >
        <div className="flex h-screen flex-col items-center justify-center">
          <p className="mt-6 text-4xl font-semibold text-red-600 sm:text-5xl dark:text-red-500">
            500
          </p>
          <h1 className="mt-4 text-2xl font-semibold text-gray-900 dark:text-gray-50">
            Се случи грешка
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Жалиме, се случи неочекувана грешка. Ве молиме обидете се повторно.
          </p>

          {process.env.NODE_ENV === "development" && (
            <details className="mt-4 max-w-md">
              <summary className="cursor-pointer text-sm text-gray-500 dark:text-gray-400">
                Детали за грешката (само во развој)
              </summary>
              <pre className="mt-2 whitespace-pre-wrap text-xs text-gray-600 dark:text-gray-400">
                {error.message}
              </pre>
            </details>
          )}

          <div className="mt-8 flex gap-4">
            <button
              onClick={() => reset?.() ?? window.location.reload()}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:text-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              Обиди се повторно
            </button>

            <a
              href="/"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:text-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              Назад кон преглед
              <svg
                className="w-4 h-4 ml-2 stroke-gray-900 dark:stroke-gray-50"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </body>
    </html>
  )
}
