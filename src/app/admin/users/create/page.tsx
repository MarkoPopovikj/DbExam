import ContentWrapper from "@/components/ContentWrapper"
import { CreateUserView } from "@/components/users/CreateUserView"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Креирај корисник | DbExam",
  description: "Додадете нов корисник со администраторски или операторски привилегии.",
}

export const revalidate = 3600

export default function CreateUserPage() {
  return (
    <ContentWrapper>
      <CreateUserView />
    </ContentWrapper>
  )
}
