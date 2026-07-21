import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Страницата не е пронајдена | DbExam",
  description: "Страницата што ја барате не беше пронајдена.",
}

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center dark:bg-gray-950">
      <p className="mt-6 text-4xl font-semibold text-primary-600 sm:text-5xl dark:text-primary-500">
        404
      </p>
      <h1 className="mt-4 text-2xl font-semibold text-gray-900 dark:text-gray-50">
        Страницата не е пронајдена
      </h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
        Страницата што ја барате не беше пронајдена.
      </p>
      <a
        href="/"
        className="group inline-flex items-center px-4 py-2 mt-8 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:text-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:hover:bg-gray-700"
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
  )
}
