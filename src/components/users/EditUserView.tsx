"use client"

import { PageHeader } from "@/components/PageHeader"
import { EditUserForm } from "@/components/users/EditUserForm"
import { ModalResetPassword } from "@/components/users/ModalResetPassword"
import { Button } from "@/components/Button"
import { RiLock2Line } from "@remixicon/react"
import { useQueryState } from "nuqs"
import { Suspense } from "react"

export function EditUserView({ userId }: { userId: number }) {
  const [, setResetPasswordUserId] = useQueryState("resetPassword")

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <PageHeader
            title={"Уреди корисник"}
            subtitle={"Ажурирајте ги податоците, улогата и статусот на корисникот."}
            backHref="/admin/users"
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          className="w-full gap-2 sm:mt-0 sm:w-auto"
          onClick={() => setResetPasswordUserId(userId.toString())}
        >
          <RiLock2Line className="h-4 w-4" />
          {"Ресетирај лозинка"}
        </Button>
      </div>
      <EditUserForm userId={userId} />
      <Suspense>
        <ModalResetPassword />
      </Suspense>
    </div>
  )
}
