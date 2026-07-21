"use client"

import { Button } from "@/components/Button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/Dialog"
import { useRouter, useSearchParams } from "next/navigation"
import { useDeleteJobType } from "@/query/useJobTypes"
import { toast } from "sonner"

export function DeleteJobTypeDialog() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const deleteId = searchParams.get("delete")
  const isOpen = !!deleteId

  const deleteMutation = useDeleteJobType()

  const handleClose = () => {
    const params = new URLSearchParams(searchParams)
    params.delete("delete")
    router.push(`?${params.toString()}`, { scroll: false })
  }

  const handleDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(Number(deleteId), {
        onSuccess: () => {
          toast.success("Видот на обврска е успешно избришан")
          handleClose()
        },
        onError: () => {
          toast.error("Грешка при бришење на видот на обврска")
        },
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Избриши вид на обврска?</DialogTitle>
          <DialogDescription>
            Дали сте сигурни дека сакате да го избришете овој вид на обврска? Оваа
            акција не може да се врати.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={deleteMutation.isPending}
          >
            Откажи
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            isLoading={deleteMutation.isPending}
            loadingText="Се брише..."
          >
            Избриши
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
