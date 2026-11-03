import { RiCloseLine } from "@remixicon/react"
import { Button } from "@/components/Button"
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/Dialog"
import { cx } from "@/lib/utils"

// Header and footer for dialogs that hold a form. ConfirmDialog covers yes/no questions.

export function FormDialogHeader({
  title,
  description,
  onClose,
}: {
  title: string
  description?: React.ReactNode
  onClose: () => void
}) {
  return (
    <DialogHeader className="flex-row items-start justify-between gap-4">
      <div className="min-w-0">
        <DialogTitle>{title}</DialogTitle>
        {description && (
          <DialogDescription className="mt-1 text-sm">{description}</DialogDescription>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        onClick={onClose}
        aria-label="Затвори"
        className="-mr-2 -mt-1 aspect-square shrink-0 p-1.5"
      >
        <RiCloseLine className="size-5" aria-hidden="true" />
      </Button>
    </DialogHeader>
  )
}

export function FormDialogFooter({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <DialogFooter
      className={cx(
        "mt-6 gap-2 border-t border-gray-200 pt-5 sm:space-x-0 dark:border-gray-800",
        className,
      )}
    >
      {children}
    </DialogFooter>
  )
}
