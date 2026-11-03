import { Link } from "@tanstack/react-router"

import { Button } from "@/components/Button"

// The 404 message, in the style of MGeodetWEB's StatusMessage.
export function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <span className="inline-flex items-center rounded-full bg-white/60 px-3 py-1 text-xs font-medium tabular-nums text-gray-700 ring-1 ring-gray-900/10 dark:bg-gray-900/60 dark:text-gray-300 dark:ring-white/10">
        Грешка 404
      </span>
      <h1 className="mt-6 text-balance text-3xl font-semibold tracking-tighter text-gray-900 sm:text-4xl dark:text-gray-50">
        Страницата не е пронајдена
      </h1>
      <p className="mt-4 max-w-md text-balance text-base text-gray-600 dark:text-gray-400">
        Линкот е погрешен или страницата е преместена.
      </p>
      <Button asChild className="mt-8">
        <Link to="/">Почетна</Link>
      </Button>
    </div>
  )
}
