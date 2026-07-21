import ContentWrapper from "@/components/ContentWrapper"
import { JobTypeTable } from "@/components/job-types/JobTypeTable"
import { ModalJobType } from "@/components/job-types/ModalJobType"
import { Metadata } from "next"
import { Suspense } from "react"
import { DeleteJobTypeDialog } from "@/components/job-types/DeleteJobTypeDialog"

export const metadata: Metadata = {
  title: "Видови | DbExam",
  description: "Управувајте со видовите на обврски.",
}

export const revalidate = 3600

export default function JobTypesPage() {
  return (
    <ContentWrapper>
      <div className="space-y-4">
        <div className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50">
              Видови
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Управувајте со сите достапни видови на обврски
            </p>
          </div>

          <ModalJobType />
        </div>

        <JobTypeTable />

        <Suspense>
          <DeleteJobTypeDialog />
        </Suspense>
      </div>
    </ContentWrapper>
  )
}
