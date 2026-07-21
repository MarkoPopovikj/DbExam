"use client"

import React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/Dialog"
import { Button } from "@/components/Button"
import { RiCloseLine, RiDeleteBinLine } from "@remixicon/react"
import { useRouter, useSearchParams } from "next/navigation"
import { useDeleteJob } from "@/query/useJobs"
import { toast } from "sonner"

export function DeleteJobDialog() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const deleteId = searchParams.get("delete")
  const isOpen = !!deleteId
  const deleteMutation = useDeleteJob()

  const handleClose = () => {
    const params = new URLSearchParams(searchParams)
    params.delete("delete")
    router.push(`?${params.toString()}`, { scroll: false })
  }

  const handleConfirm = async () => {
    if (!deleteId) return
    try {
      await deleteMutation.mutateAsync(parseInt(deleteId))
      toast.success("Обврската е успешно избришана")
      handleClose()
    } catch {
      toast.error("Грешка при бришење на обврската")
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="space-y-3">
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <RiDeleteBinLine className="size-5" />
            Избриши обврска
          </DialogTitle>
          <DialogDescription className="text-base leading-relaxed text-gray-500 dark:text-gray-400">
            Дали сте сигурни дека сакате трајно да ја избришете обврска{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              #{deleteId}
            </span>
            ? Сите вредности и документи поврзани со оваа обврска исто така ќе
            бидат избришани. Оваа акција не може да се врати.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-4 gap-2 sm:gap-0">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={deleteMutation.isPending}
            className="flex items-center gap-2"
          >
            <RiCloseLine className="size-4" />
            Откажи
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            isLoading={deleteMutation.isPending}
            loadingText="Се брише..."
            className="flex items-center gap-2"
          >
            <RiDeleteBinLine className="size-4" />
            Избриши
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
