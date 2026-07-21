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
import type { JobStepWithAttributes } from "@/lib/api/types/JobType"

interface DeleteJobStepDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  step: JobStepWithAttributes | null
  onConfirm: () => Promise<void>
  isLoading?: boolean
}

export function DeleteJobStepDialog({
  open,
  onOpenChange,
  step,
  onConfirm,
  isLoading = false,
}: DeleteJobStepDialogProps) {
  if (!step) return null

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
            Избриши чекор
          </DialogTitle>
          <DialogDescription className="text-base leading-relaxed text-gray-500 dark:text-gray-400">
            Дали сте сигурни дека сакате трајно да го избришете чекорот{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              "{step.step_name}"
            </span>
            ? Сите атрибути и податоци поврзани со овој чекор исто така ќе
            бидат избришани. Оваа акција не може да се врати.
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
