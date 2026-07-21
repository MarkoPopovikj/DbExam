import ContentWrapper from "@/components/ContentWrapper"
import { LookupDictionaryTable } from "@/components/lookup-dictionaries/LookupDictionaryTable"
import { ModalDictionary } from "@/components/lookup-dictionaries/ModalDictionary"
import { Metadata } from "next"
import { Suspense } from "react"
import { DeleteDictionaryDialog } from "@/components/lookup-dictionaries/DeleteDictionaryDialog"

export const metadata: Metadata = {
  title: "Речници | DbExam",
  description: "Управувајте со речниците и нивните вредности.",
}

export const revalidate = 3600

export default function LookupDictionariesPage() {
  return (
    <ContentWrapper>
      <div className="space-y-4">
        <div className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50">
              Речници
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Управувајте со речници за паѓачки менија што може да се користат низ ентитетите на мапата
            </p>
          </div>

          <ModalDictionary />
        </div>

        <LookupDictionaryTable />

        <Suspense>
          <DeleteDictionaryDialog />
        </Suspense>
      </div>
    </ContentWrapper>
  )
}
