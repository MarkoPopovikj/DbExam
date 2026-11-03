import { RiBookOpenLine, type RemixiconComponentType } from "@remixicon/react"

export type SidebarLink = {
  name: string
  to: "/courses"
  icon: RemixiconComponentType
}

// The drill-down starts at courses. A course leads to its exams and materials,
// an exam to its tasks, groups and datasets.
export const navigation: SidebarLink[] = [
  { name: "Курсеви", to: "/courses", icon: RiBookOpenLine },
]
