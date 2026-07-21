import ContentWrapper from "@/components/ContentWrapper"
import { PageHeader } from "@/components/PageHeader"
import { Metadata } from "next"
import { JobTypeDetailsClient } from "@/components/job-types/JobTypeDetailsClient"

export const metadata: Metadata = {
  title: "Детали за вид на обврска | DbExam",
}

interface PageProps {
  params: { id: string }
}

export default function JobTypeDetailsPage({ params }: PageProps) {
  const jobTypeId = parseInt(params.id, 10)

  return (
    <ContentWrapper>
      <div className="space-y-6">
        <PageHeader
          title="Детали за вид на обврска"
          subtitle={`Уредување на чекори и атрибути за вид на обврска со ID: ${jobTypeId}`}
        />

        <section aria-labelledby="job-type-details-form">
          <JobTypeDetailsClient jobTypeId={jobTypeId} />
        </section>
      </div>
    </ContentWrapper>
  )
}
