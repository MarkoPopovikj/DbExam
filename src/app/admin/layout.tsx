import { Sidebar } from "@/components/navigation/Sidebar"
import { cookies } from "next/headers"

export default async function Layout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const cookieStore = await cookies()
  const collapsedState = cookieStore.get("sidebarCollapsed")?.value === "true"

  return (
    <div className="min-h-[100svh] overflow-y-auto lg:flex lg:h-screen lg:overflow-hidden">
      <Sidebar initialCollapsed={collapsedState} />
      <div className="min-w-0 flex-1 overflow-x-hidden">{children}</div>
    </div>
  )
}
