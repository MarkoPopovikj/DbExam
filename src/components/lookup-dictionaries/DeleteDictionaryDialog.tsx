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
import { useDeleteLookupDictionary } from "@/query/useLookupDictionaries"
import { toast } from "sonner"

export function DeleteDictionaryDialog() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const deleteId = searchParams.get("delete")
  const isOpen = !!deleteId

  const deleteMutation = useDeleteLookupDictionary()

  const handleClose = () => {
    const params = new URLSearchParams(searchParams)
    params.delete("delete")
    router.push(`?${params.toString()}`, { scroll: false })
  }

  const handleDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(Number(deleteId), {
        onSuccess: () => {
          toast.success("Речникот е успешно избришан (Dictionary deleted)")
          handleClose()
        },
        onError: () => {
          toast.error("Грешка при бришење на речникот (Failed to delete)")
        },
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Избриши речник?</DialogTitle>
          <DialogDescription>
            Дали сте сигурни дека сакате да го избришете овој речник? Оваа
            акција ќе ги избрише и сите вредности поврзани со него и не може да се врати.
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
