"use client"

import { Button } from "@/components/Button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/Dialog"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import { toast } from "sonner"
import {
  useCreateLookupValue,
  useUpdateLookupValue,
} from "@/query/useLookupValues"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiCloseLine, RiEdit2Line, RiListUnordered } from "@remixicon/react"
import React, { useEffect } from "react"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { LookupValue } from "@/lib/api/types/LookupValue"

const valueSchema = z.object({
  name: z.string().min(1, "Вредноста е задолжителна"),
})

type ValueFormData = z.infer<typeof valueSchema>

interface ModalValueProps {
  dictionaryId: number
  isOpen: boolean
  onClose: () => void
  editingValue?: LookupValue | null
}

export function ModalValue({
                             dictionaryId,
                             isOpen,
                             onClose,
                             editingValue,
                           }: ModalValueProps) {
  const [internalMode, setInternalMode] = React.useState<"add" | "edit">("add")
  const isEditing = internalMode === "edit"

  const createMutation = useCreateLookupValue(dictionaryId)
  const updateMutation = useUpdateLookupValue(dictionaryId)

  const isPending = createMutation.isPending || updateMutation.isPending
  const hasError = createMutation.isError || updateMutation.isError

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ValueFormData>({
    resolver: zodResolver(valueSchema),
    mode: "onSubmit",
    defaultValues: {
      name: "",
    },
  })

  // Populate form when editing, or clear it when adding
  useEffect(() => {
    if (isOpen) {
      const mode = editingValue ? "edit" : "add"
      setInternalMode(mode)
      if (mode === "edit" && editingValue) {
        reset({
          name: editingValue.name || "",
        })
      } else {
        reset({
          name: "",
        })
      }
    }
  }, [isOpen, editingValue, reset])

  const handleClose = () => {
    onClose()
  }

  const onSubmit = async (data: ValueFormData) => {
    try {
      if (isEditing && editingValue) {
        await updateMutation.mutateAsync({
          id: editingValue.id,
          data: { name: data.name },
        })
        toast.success("Вредноста е успешно ажурирана (Value updated)")
      } else {
        await createMutation.mutateAsync({
          lookup_dictionary_id: dictionaryId,
          name: data.name as any,
          sort_order: 0,
        })
        toast.success("Вредноста е успешно додадена (Value created)")
      }
      handleClose()
    } catch (error) {
      toast.error(isEditing ? "Грешка при ажурирање" : "Грешка при додавање")
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/20">
                {isEditing ? (
                  <RiEdit2Line className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                ) : (
                  <RiListUnordered className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                )}
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold text-gray-900 dark:text-gray-50">
                  {isEditing ? "Уреди вредност" : "Додади вредност"}
                </DialogTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {isEditing
                    ? "Ажурирајте ја оваа вредност"
                    : "Внесете ја новата вредност"}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <RiCloseLine className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Вредност *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="Внесете вредност"
                hasError={!!errors.name}
                className={
                  errors.name
                    ? "border-red-500 focus:ring-red-500"
                    : ""
                }
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isPending}
              className="h-10 flex-1 font-medium"
            >
              Откажи
            </Button>
            <Button
              type="submit"
              isLoading={isPending}
              className={`h-10 flex-1 font-medium ${
                hasError
                  ? "bg-red-600 hover:bg-red-700 focus:ring-red-500"
                  : "bg-primary-600 hover:bg-primary-700 focus:ring-primary-500"
              }`}
            >
              {isPending
                ? "Се зачувува..."
                : isEditing
                  ? "Зачувај промени"
                  : "Додади вредност"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}