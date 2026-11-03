import { createFileRoute } from "@tanstack/react-router"

import { PageHeader } from "@/components/PageHeader"

// Slice 2 fills this page: the course list, create, edit and deactivate.
export const Route = createFileRoute("/_app/courses/")({
  head: () => ({ meta: [{ title: "Курсеви | DbExam" }] }),
  component: CoursesPage,
})

function CoursesPage() {
  return (
    <PageHeader
      title="Курсеви"
      subtitle="Секој курс ги има своите испити, папки и документи."
    />
  )
}
