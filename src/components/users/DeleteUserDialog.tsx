"use client"

import { useQueryState } from "nuqs"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/Dialog"
import { Button } from "@/components/Button"
import { toast, parseApiError } from "@/lib/toast"
import { RiAlertFill, RiCloseLine } from "@remixicon/react"
import { useDeleteUser, useUsers } from "@/query/useUsers"

export function DeleteUserDialog() {
  const [deleteUserId] = useQueryState("delete")
  const [, setDeleteUserId] = useQueryState("delete")
  const isOpen = !!deleteUserId
  const userId = deleteUserId ? Number(deleteUserId) : null

  // Get the user from the cache
  const { data } = useUsers()
  const user = data?.users?.find((u) => u.id === userId)

  const deleteMutation = useDeleteUser()
  const isPending = deleteMutation.isPending

  const handleClose = () => {
    setDeleteUserId(null)
  }

  const handleDelete = async () => {
    if (!userId) return

    try {
      await deleteMutation.mutateAsync(userId)
      toast.success(`Корисникот ${user?.username ?? ""} е успешно избришан`)
      handleClose()
    } catch (error: unknown) {
      const parsed = await parseApiError(error, "Неуспешно бришење на корисник")
      toast.error(parsed.message)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/20">
                <RiAlertFill className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold text-gray-900 dark:text-gray-50">
                  {"Избриши корисник"}
                </DialogTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {"Оваа акција не може да се врати назад."}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-800"
              disabled={isPending}
            >
              <RiCloseLine className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
            <p className="text-sm text-red-800 dark:text-red-200">
              {"Дали сте сигурни дека сакате да го избришете корисникот"}{" "}
              <strong className="font-semibold">{user?.username}</strong>?{" "}
              {"Оваа акција ќе ја деактивира корисничката сметка."}
            </p>
          </div>

          {user && (
            <div className="space-y-2 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                {"Детали за корисникот"}
              </p>
              <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                <p>
                  <strong>{"Корисничко име"}:</strong> {user.username}
                </p>
                <p>
                  <strong>{"Е-пошта"}:</strong> {user.email}
                </p>
                <p>
                  <strong>{"Име и презиме"}:</strong> {user.first_name} {user.last_name}
                </p>
                <p>
                  <strong>{"Улога"}:</strong> {user.role === "admin" ? "Администратор" : "Оператор"}
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isPending}
              className="h-11 flex-1 font-medium"
            >
              {"Откажи"}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
              className="h-11 flex-1 font-medium"
            >
              {isPending ? "Се брише..." : "Избриши корисник"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
