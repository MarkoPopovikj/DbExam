import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { User } from "@/types/User"
import { format } from "date-fns"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/DropdownMenu"
import { Button } from "@/components/Button"
import { MoreVertical } from "lucide-react"
import Link from "next/link"
import { useQueryState } from "nuqs"

const ActionsCell = ({ user }: { user: User }) => {
  const [, setDeleteUserId] = useQueryState("delete")
  const [, setResetPasswordUserId] = useQueryState("resetPassword")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          onClick={() => setResetPasswordUserId(user.id.toString())}
          className="cursor-pointer text-blue-600 dark:text-blue-400"
        >
          {"Ресетирај лозинка"}
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer p-0">
          <Link href={`/admin/users/edit/${user.id}`} className="w-full px-2 py-1.5">
            {"Уреди"}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setDeleteUserId(user.id.toString())}
          className="cursor-pointer text-red-600 dark:text-red-400"
        >
          {"Избриши"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function useUserColumns(): ColumnDef<User>[] {

  return React.useMemo(
    () => [
      {
        accessorKey: "username",
        header: "Корисничко име",
        cell: ({ row }) => (
          <div className="font-medium text-gray-900 dark:text-gray-50">
            {row.getValue("username")}
          </div>
        ),
        meta: { className: "min-w-[150px]" },
      },
      {
        accessorKey: "email",
        header: "Е-пошта",
        cell: ({ row }) => (
          <div className="text-gray-600 dark:text-gray-400">
            {row.getValue("email")}
          </div>
        ),
        meta: { className: "min-w-[200px]" },
      },
      {
        accessorKey: "first_name",
        header: "Име",
        cell: ({ row }) => (
          <div className="text-gray-600 dark:text-gray-400">
            {row.getValue("first_name")}
          </div>
        ),
        meta: { className: "min-w-[120px]" },
      },
      {
        accessorKey: "last_name",
        header: "Презиме",
        cell: ({ row }) => (
          <div className="text-gray-600 dark:text-gray-400">
            {row.getValue("last_name")}
          </div>
        ),
        meta: { className: "min-w-[120px]" },
      },
      {
        accessorKey: "role",
        header: "Улога",
        cell: ({ row }) => {
          const role = row.getValue("role") as string
          const bgColor =
            role === "admin"
              ? "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200"
              : "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"

          return (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${bgColor}`}
            >
              {role === "admin" ? "Администратор" : "Оператор"}
            </span>
          )
        },
        meta: { className: "min-w-[100px]" },
      },
      {
        accessorKey: "is_active",
        header: "Статус",
        cell: ({ row }) => {
          const isActive = row.getValue("is_active") as boolean
          return (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                isActive
                  ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                  : "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
              }`}
            >
              {isActive ? "Активна" : "Неактивна"}
            </span>
          )
        },
        meta: { className: "min-w-[100px]" },
      },
      {
        accessorKey: "created_on",
        header: "Креиран",
        cell: ({ row }) => {
          const date = new Date(row.getValue("created_on") as string)
          return (
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {format(date, "MMM dd, yyyy")}
            </div>
          )
        },
        meta: { className: "min-w-[120px]" },
      },
      {
        id: "actions",
        cell: ({ row }) => <ActionsCell user={row.original} />,
        meta: { className: "w-[50px]" },
      },
    ],
    [],
  )
}
