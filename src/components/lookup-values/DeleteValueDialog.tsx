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
import { useDeleteLookupValue } from "@/query/useLookupValues"
import { LookupValue } from "@/lib/api/types/LookupValue"
import { toast } from "sonner"
import { getLocalizedText } from "@/lib/utils/localized"

interface DeleteValueDialogProps {
  isOpen: boolean
  onClose: () => void
  value: LookupValue | null
  dictionaryId: number
}

export function DeleteValueDialog({
  isOpen,
  onClose,
  value,
  dictionaryId,
}: DeleteValueDialogProps) {
  const language = "mk"
  const deleteMutation = useDeleteLookupValue(dictionaryId)

  const handleDelete = () => {
    if (!value) return

    deleteMutation.mutate(value.id, {
      onSuccess: () => {
        toast.success("Вредноста е успешно избришана (Value deleted)")
        onClose()
      },
      onError: () => {
        toast.error("Грешка при бришење на вредноста (Failed to delete)")
      },
    })
  }

  // Get the display name safely
  const valueName = value
    ? getLocalizedText(value.name, language, "оваа вредност")
    : "оваа вредност"

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Избриши вредност? (Delete Value?)</DialogTitle>
          <DialogDescription>
            Дали сте сигурни дека сакате да ја избришете вредноста
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {" "}
              "{valueName}"
            </span>
            ? Оваа акција е трајна и не може да се врати.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={deleteMutation.isPending}
          >
            Откажи
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            isLoading={deleteMutation.isPending}
          >
            Избриши
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
