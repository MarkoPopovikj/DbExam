import ContentWrapper from "@/components/ContentWrapper"
import type { Metadata } from "next"
import EditProfileForm from "@/components/overview/EditProfileForm"

export const revalidate = 1800

export const metadata: Metadata = {
  title: "Уреди профил | DbExam",
  description: "Уредете го вашиот профил",
}

export default async function Home() {
  return (
    <ContentWrapper>
      <section aria-labelledby="profile" className="mb-10">
        <EditProfileForm />
      </section>
    </ContentWrapper>
  )
}
