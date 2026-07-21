import Link from "next/link"

import { Button } from "@/components/Button"

export default function HomePage() {
  return (
    <div className="flex h-[100dvh] flex-col items-center justify-center gap-6 bg-white dark:bg-gray-950">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
        DbExam
      </h1>
      <Button asChild>
        <Link href="/auth/login">Go to login</Link>
      </Button>
    </div>
  )
}
