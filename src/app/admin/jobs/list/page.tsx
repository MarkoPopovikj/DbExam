import ContentWrapper from "@/components/ContentWrapper"
import { JobTable } from "@/components/jobs/JobTable"
import { DeleteJobDialog } from "@/components/jobs/DeleteJobDialog"
import { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Обврски | DbExam",
  description: "Прегледајте и управувајте со сите обврски.",
}

export const revalidate = 0

export default function JobsListPage() {
  return (
    <ContentWrapper>
      <div className="space-y-4">
        <div className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50">
              Обврски
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Преглед на сите обврски во системот
            </p>
          </div>
        </div>

        <Suspense>
          <JobTable />
        </Suspense>

        <Suspense>
          <DeleteJobDialog />
        </Suspense>
      </div>
    </ContentWrapper>
  )
}
