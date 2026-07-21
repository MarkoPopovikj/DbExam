import ContentWrapper from "@/components/ContentWrapper"
import { EditUserView } from "@/components/users/EditUserView"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Уреди корисник | DbExam",
  description: "Ажурирајте сметка, улога и статус на овој корисник.",
}

export const revalidate = 3600

interface PageProps {
  params: Promise<{ userId: string }>
}

export default async function EditUserPage({ params }: PageProps) {
  const { userId: id } = await params
  const n = parseInt(id, 10)
  if (isNaN(n)) notFound()

  return (
    <ContentWrapper>
      <EditUserView userId={n} />
    </ContentWrapper>
  )
}
