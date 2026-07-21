"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { toast } from "sonner"
import { RiEdit2Line } from "@remixicon/react"

import { Button } from "@/components/Button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/Dialog"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import { JobStep } from "@/lib/api/types/JobStep"
import { useCreateJobStep, useUpdateJobStep } from "@/query/useJobSteps"

const jobStepSchema = z.object({
  step_name: z.string().min(1, "Името на чекорот е задолжително"),
})

type JobStepFormData = z.infer<typeof jobStepSchema>

interface ModalJobStepProps {
  jobTypeId: number
  isOpen: boolean
  onClose: () => void
  editingStep?: JobStep | null
}

export function ModalJobStep({
  jobTypeId,
  isOpen,
  onClose,
  editingStep,
}: ModalJobStepProps) {
  const [internalMode, setInternalMode] = React.useState<"add" | "edit">("add")
  const isEditing = internalMode === "edit"

  const createMutation = useCreateJobStep()
  const updateMutation = useUpdateJobStep()
  const isLoading = createMutation.isPending || updateMutation.isPending

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<JobStepFormData>({
    resolver: zodResolver(jobStepSchema),
    defaultValues: {
      step_name: "",
    },
  })

  React.useEffect(() => {
    if (isOpen) {
      if (editingStep) {
        setInternalMode("edit")
        setValue("step_name", editingStep.step_name)
      } else {
        setInternalMode("add")
        reset({ step_name: "" })
      }
    }
  }, [isOpen, editingStep, setValue, reset])

  const onSubmit = async (data: JobStepFormData) => {
    try {
      if (isEditing && editingStep) {
        await updateMutation.mutateAsync({
          id: editingStep.id,
          data: {
            step_name: data.step_name,
          },
        })
        toast.success("Чекорот е успешно ажуриран")
      } else {
        await createMutation.mutateAsync({
          job_type_id: jobTypeId,
          step_name: data.step_name,
        })
        toast.success("Чекорот е успешно креиран")
      }
      handleClose()
    } catch (error) {
      toast.error("Грешка при зачувување на чекорот")
    }
  }

  const handleClose = () => {
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400">
              <RiEdit2Line className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {isEditing ? "Уреди чекор" : "Додади чекор"}
              </DialogTitle>
              <p className="text-sm text-gray-500">
                {isEditing
                  ? "Променете ги податоците за чекорот"
                  : "Креирајте нов чекор за овој вид на обврска"}
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="step_name">Име на чекор</Label>
            <Input
              id="step_name"
              placeholder="Внесете име на чекорот"
              {...register("step_name")}
              hasError={!!errors.step_name}
            />
            {errors.step_name && (
              <span className="text-xs text-red-500">
                {errors.step_name.message}
              </span>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isLoading}
            >
              Откажи
            </Button>
            <Button type="submit" isLoading={isLoading}>
              {isEditing ? "Зачувај промени" : "Креирај чекор"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
