"use client"

import { useQueryState } from "nuqs"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/Dialog"
import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import { toast, parseApiError } from "@/lib/toast"
import { RiLock2Line, RiCloseLine } from "@remixicon/react"
import { useResetUserPassword, useUsers } from "@/query/useUsers"
import * as z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Лозинката мора да има најмалку 8 знаци")
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, "Лозинката мора да содржи најмалку една буква и една бројка"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Лозинките не се совпаѓаат",
  path: ["confirmPassword"],
})

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>

export function ModalResetPassword() {
  const [resetPasswordUserId] = useQueryState("resetPassword")
  const [, setResetPasswordUserId] = useQueryState("resetPassword")
  const isOpen = !!resetPasswordUserId
  const userId = resetPasswordUserId ? Number(resetPasswordUserId) : null

  // Get the user from the cache
  const { data } = useUsers()
  const user = data?.users?.find((u) => u.id === userId)

  const resetPasswordMutation = useResetUserPassword()
  const isPending = resetPasswordMutation.isPending

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onSubmit",
  })

  const handleClose = () => {
    setResetPasswordUserId(null)
    resetPasswordMutation.reset()
    setTimeout(() => {
      reset()
    }, 200)
  }

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!userId) return

    try {
      await resetPasswordMutation.mutateAsync({
        id: userId,
        password: data.password,
      })
      toast.success(`Лозинката за ${user?.username ?? ""} е успешно ресетирана`)
      handleClose()
    } catch (error: unknown) {
      const parsed = await parseApiError(error, "Неуспешно ресетирање на лозинката")
      toast.error(parsed.message)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/20">
                <RiLock2Line className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold text-gray-900 dark:text-gray-50">
                  {"Ресетирај лозинка"}
                </DialogTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {user ? `за ${user.username}` : ""}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <RiCloseLine className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">{"Нова лозинка"} *</Label>
              <Input
                id="password"
                type="password"
                {...register("password")}
                placeholder="••••••••"
                hasError={!!errors.password}
                disabled={isPending}
              />
              {errors.password && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{"Потврди лозинка"} *</Label>
              <Input
                id="confirmPassword"
                type="password"
                {...register("confirmPassword")}
                placeholder="••••••••"
                hasError={!!errors.confirmPassword}
                disabled={isPending}
              />
              {errors.confirmPassword && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <strong>{"Напомена"}:</strong> {"Споделете ја новата лозинка безбедно со корисникот."}
              </p>
            </div>
          </div>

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
              type="submit"
              disabled={isPending}
              className="h-11 flex-1 font-medium"
            >
              {isPending ? "Се ресетира..." : "Ресетирај лозинка"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
