import ContentWrapper from "@/components/ContentWrapper"
import { OverviewCard } from "@/components/overview/OverviewCard"
import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/Button"
import { RiPencilLine } from "@remixicon/react"

export const revalidate = 1800

export const metadata: Metadata = {
  title: "Почетна | DbExam",
  description: "Почетна страница на DbExam",
  other: { "cache-tag": "home-page" },
}

export default async function Home() {
  return (
    <ContentWrapper>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between">
          <h1
            id="profile"
            className="scroll-mt-10 text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50"
          >
            Преглед на профил
          </h1>
          <Link href="/admin/overview/edit" className="sm:shrink-0">
            <Button className="gap-2 dark:text-white">
              <RiPencilLine className="size-4" />
              Уреди профил
            </Button>
          </Link>
        </div>

        <OverviewCard />
      </div>
    </ContentWrapper>
  )
}
