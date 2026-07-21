import { siteConfig } from "@/app/siteConfig"
import {
  RemixiconComponentType,
  RiMapPinLine,
  RiShapesLine,
  RiBook3Line,
  RiTaskLine,
  RiTeamLine,
  RiHome2Line,
} from "@remixicon/react"

export type SidebarLink = {
  name: string
  href: string
  icon: RemixiconComponentType
  roles?: string[]
  badge?: string | number
}

export type SidebarGroup = {
  name: string
  icon: RemixiconComponentType
  items: (SidebarLink | SidebarGroup)[]
  roles?: string[]
  badge?: string | number
}

export const navigation: (SidebarLink | SidebarGroup)[] = [
  {
    name: "Преглед",
    href: siteConfig.baseLinks.overview,
    icon: RiHome2Line,
  },
  {
    name: "Обврски",
    icon: RiMapPinLine,
    items: [
      {
        name: "Видови",
        href: siteConfig.baseLinks.jobs.types,
        icon: RiShapesLine,
      },
      {
        name: "Речници",
        href: siteConfig.baseLinks.jobs.lookupValues,
        icon: RiBook3Line,
      },
      {
        name: "Тековни",
        href: siteConfig.baseLinks.jobs.list,
        icon: RiTaskLine,
      },
    ],
  },
  {
    name: "Корисници",
    href: siteConfig.baseLinks.users,
    icon: RiTeamLine,
  },
]

/** @deprecated use `navigation` directly */
export const createSafeNavigation = (): (SidebarLink | SidebarGroup)[] => navigation
