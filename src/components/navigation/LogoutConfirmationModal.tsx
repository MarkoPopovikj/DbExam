"use client"

import { Button } from "../Button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "../Dialog"
import { RiCloseLine, RiLogoutBoxLine } from "@remixicon/react"

interface LogoutConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  isLoading?: boolean
}

export function LogoutConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: LogoutConfirmationModalProps) {
  const handleConfirm = () => {
    onConfirm()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="space-y-3">
          <DialogTitle className="flex items-center gap-2">
            <RiLogoutBoxLine className="size-5 text-red-600" />
            Потврди одјава
          </DialogTitle>
          <DialogDescription className="text-base leading-relaxed">
            Дали сте сигурни дека сакате да се одјавите? Ќе бидете пренасочени кон јавната почетна страница.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0 mt-4">
          <Button
            variant="secondary"
            onClick={onClose}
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
            loadingText="Се вчитува..."
            className="flex items-center gap-2"
          >
            <RiLogoutBoxLine className="size-4" />
            Одјава
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
