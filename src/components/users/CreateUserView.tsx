"use client"

import { PageHeader } from "@/components/PageHeader"
import { CreateUserForm } from "@/components/users/CreateUserForm"

export function CreateUserView() {

  return (
    <div className="space-y-6">
      <PageHeader
        title={"Креирај нов корисник"}
        subtitle={"Додадете нов корисник во системот со администраторски или операторски привилегии."}
        backHref="/admin/users"
      />
      <CreateUserForm />
    </div>
  )
}
