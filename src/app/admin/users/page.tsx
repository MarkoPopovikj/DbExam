import { Button } from "@/components/Button"
import ContentWrapper from "@/components/ContentWrapper"
import { UsersTable } from "@/components/users/UsersTable"
import { ModalResetPassword } from "@/components/users/ModalResetPassword"
import { DeleteUserDialog } from "@/components/users/DeleteUserDialog"
import { RiAddLine } from "@remixicon/react"
import { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Корисници | DbExam",
  description: "Управувајте со корисници, улоги и лозинки за пристап.",
}

export const revalidate = 3600

export default function UsersPage() {
  return (
    <ContentWrapper>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50">
              Корисници
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Управувајте со корисници, улоги и лозинки за пристап.
            </p>
          </div>

          <Button asChild className="sm:shrink-0">
            <Link href="/admin/users/create" className="gap-2">
              <RiAddLine className="size-4" />
              Додади корисник
            </Link>
          </Button>
        </div>

        <UsersTable />

        <Suspense>
          <ModalResetPassword />
          <DeleteUserDialog />
        </Suspense>
      </div>
    </ContentWrapper>
  )
}
