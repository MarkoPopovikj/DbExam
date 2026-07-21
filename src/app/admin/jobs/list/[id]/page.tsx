import ContentWrapper from "@/components/ContentWrapper"
import { JobDetailsClient } from "@/components/jobs/JobDetailsClient"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Детали за обврска | DbExam",
}

export const revalidate = 0

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function JobDetailsPage({ params }: PageProps) {
  const { id } = await params
  const n = parseInt(id, 10)
  if (isNaN(n)) notFound()

  return (
    <ContentWrapper>
      <JobDetailsClient jobId={n} />
    </ContentWrapper>
  )
}
