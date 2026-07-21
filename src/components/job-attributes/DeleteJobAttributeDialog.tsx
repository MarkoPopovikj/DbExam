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
import type { JobAttribute } from "@/lib/api/types/JobAttribute"

interface DeleteJobAttributeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  attribute: JobAttribute | null
  onConfirm: () => Promise<void>
  isLoading?: boolean
}

export function DeleteJobAttributeDialog({
  open,
  onOpenChange,
  attribute,
  onConfirm,
  isLoading = false,
}: DeleteJobAttributeDialogProps) {
  if (!attribute) return null

  const handleConfirm = async () => {
    try {
      await onConfirm()
      onOpenChange(false)
    } catch (error) {
      console.error("Delete failed:", error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="space-y-3">
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <RiDeleteBinLine className="size-5" />
            Избриши атрибут
          </DialogTitle>
          <DialogDescription className="text-base leading-relaxed text-gray-500 dark:text-gray-400">
            Дали сте сигурни дека сакате трајно да го избришете атрибутот{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              "{attribute.name}"
            </span>
            ? Сите вредности поврзани со овој атрибут исто така ќе бидат
            отстранети. Оваа акција не може да се врати.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-4 gap-2 sm:gap-0">
          <Button
            variant="secondary"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RiCloseLine className="size-4" />
            Откажи
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            isLoading={isLoading}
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
