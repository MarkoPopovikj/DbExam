import { createFileRoute, redirect } from "@tanstack/react-router"

// The drill-down starts at courses, so the home page is the course list.
export const Route = createFileRoute("/_app/")({
  beforeLoad: () => {
    throw redirect({ to: "/courses", replace: true })
  },
})
