import { RiDeleteBinLine, RiQuestionLine, type RemixiconComponentType } from "@remixicon/react"
import { Button } from "@/components/Button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/Dialog"
import { cx } from "@/lib/utils"

const TONES = {
  danger: {
    icon: RiDeleteBinLine,
    iconClass: "bg-red-50 text-red-600 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-400/20",
    button: "destructive",
  },
  neutral: {
    icon: RiQuestionLine,
    iconClass: "bg-gray-100 text-gray-600 ring-gray-500/10 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-400/20",
    button: "primary",
  },
} as const

// A yes/no question before an action: delete, log out, change a status.
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  confirmLabel,
  loadingText,
  onConfirm,
  isLoading = false,
  tone = "danger",
  icon,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: React.ReactNode
  /** Extra content under the description, e.g. what is being deleted. */
  children?: React.ReactNode
  confirmLabel: string
  loadingText?: string
  onConfirm: () => void
  isLoading?: boolean
  tone?: keyof typeof TONES
  icon?: RemixiconComponentType
}) {
  const style = TONES[tone]
  const Icon = icon ?? style.icon

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <div className="flex items-start gap-4">
          <span
            className={cx(
              "flex size-10 shrink-0 items-center justify-center rounded-full ring-1 ring-inset",
              style.iconClass,
            )}
          >
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 pt-1">
            <DialogTitle className="text-base">{title}</DialogTitle>
            <DialogDescription className="mt-1.5 text-sm leading-6 text-gray-600 dark:text-gray-400">
              {description}
            </DialogDescription>
            {children && <div className="mt-4">{children}</div>}
          </div>
        </div>

        <DialogFooter className="mt-6 gap-2 sm:space-x-0">
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Откажи
          </Button>
          <Button
            variant={style.button}
            onClick={onConfirm}
            isLoading={isLoading}
            loadingText={loadingText}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
