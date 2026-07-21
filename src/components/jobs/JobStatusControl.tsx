"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/Dialog"
import { Button } from "@/components/Button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/Select"
import { useUpdateJob } from "@/query/useJobs"
import type { JobStatus } from "@/lib/api/types/Job"
import { JOB_STATUS_LABELS } from "./columns"

// Fixed enum; any status is freely selectable (no transition graph).
const STATUS_ORDER: JobStatus[] = [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
]

interface Props {
  jobId: number
  currentStatus: JobStatus
}

export function JobStatusControl({ jobId, currentStatus }: Props) {
  const [selected, setSelected] = useState<JobStatus>(currentStatus)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const updateMutation = useUpdateJob()

  // Re-sync once the job refetches with the new status.
  useEffect(() => {
    setSelected(currentStatus)
  }, [currentStatus])

  const handleConfirm = () => {
    updateMutation.mutate(
      { id: jobId, data: { job_status: selected } },
      {
        onSuccess: () => {
          toast.success("Статусот е успешно променет")
          setConfirmOpen(false)
        },
        onError: () => toast.error("Грешка при промена на статусот"),
      },
    )
  }

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Select
          value={selected}
          onValueChange={(val) => setSelected(val as JobStatus)}
        >
          <SelectTrigger className="sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_ORDER.map((s) => (
              <SelectItem key={s} value={s}>
                {JOB_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="secondary"
          disabled={selected === currentStatus}
          onClick={() => setConfirmOpen(true)}
        >
          Промени статус
        </Button>
      </div>

      <Dialog
        open={confirmOpen}
        onOpenChange={(open) => !open && setConfirmOpen(false)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="space-y-3">
            <DialogTitle>Промена на статус</DialogTitle>
            <DialogDescription className="text-base text-gray-500 dark:text-gray-400">
              Промена на статусот во{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {JOB_STATUS_LABELS[selected]}
              </span>
              ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button
              variant="secondary"
              onClick={() => setConfirmOpen(false)}
              disabled={updateMutation.isPending}
            >
              Откажи
            </Button>
            <Button
              onClick={handleConfirm}
              isLoading={updateMutation.isPending}
              loadingText="Се менува..."
            >
              Потврди
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
