"use client"

import { Button } from "@/components/Button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/Dialog"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import { useRouter, useSearchParams } from "next/navigation"
import * as React from "react"
import {
  useCreateJobType,
  useUpdateJobType,
  useJobType,
} from "@/query/useJobTypes"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { toast } from "sonner"
import { RiAddLine } from "@remixicon/react"
import { IconPicker } from "./IconPicker"

const jobTypeSchema = z.object({
  name: z.string().min(1, "Името е задолжително"),
  description: z.string().optional(),
  icon: z.string().min(1, "Иконата е задолжителна"),
  typical_days: z
    .string()
    .min(1, "Времетраењето е задолжително")
    .regex(/^\d+(\s*[-–]\s*\d+)?$/, "Внесете број или опсег, пр. 5 или 5-7"),
})

type JobTypeFormData = z.infer<typeof jobTypeSchema>

export function ModalJobType() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [internalOpen, setInternalOpen] = React.useState(false)
  const editId = searchParams.get("edit")
  const isEditingUrl = !!editId
  const isOpen = internalOpen || isEditingUrl

  const [internalMode, setInternalMode] = React.useState<"add" | "edit">("add")
  const isEditing = internalMode === "edit"

  const { data: editingJobType, isLoading: isFetchingItem } = useJobType(
    Number(editId)
  )

  const createMutation = useCreateJobType()
  const updateMutation = useUpdateJobType()
  const isLoading =
    createMutation.isPending || updateMutation.isPending || isFetchingItem

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<JobTypeFormData>({
    resolver: zodResolver(jobTypeSchema),
    defaultValues: {
      name: "",
      description: "",
      icon: "folder-outline",
      typical_days: "",
    },
  })

  React.useEffect(() => {
    if (isOpen) {
      const mode = isEditingUrl ? "edit" : "add"
      setInternalMode(mode)
      if (mode === "edit" && editingJobType) {
        reset({
          name: editingJobType.name || "",
          description: editingJobType.description || "",
          icon: editingJobType.icon || "folder-outline",
          typical_days: editingJobType.typical_days || "",
        })
      } else if (mode === "add") {
        reset({
          name: "",
          description: "",
          icon: "folder-outline",
          typical_days: "",
        })
      }
    }
  }, [isOpen, isEditingUrl, editingJobType, reset])

  const handleClose = () => {
    setInternalOpen(false)
    if (isEditingUrl) {
      const params = new URLSearchParams(searchParams)
      params.delete("edit")
      router.push(`?${params.toString()}`, { scroll: false })
    }
  }

  const onSubmit = (data: JobTypeFormData) => {
    const payload = {
      name: data.name,
      description: data.description || null,
      icon: data.icon,
      typical_days: data.typical_days,
    }

    if (isEditing && editId) {
      updateMutation.mutate(
        { id: Number(editId), data: payload },
        {
          onSuccess: () => {
            toast.success("Видот на обврска е успешно ажуриран")
            handleClose()
          },
          onError: () => toast.error("Грешка при ажурирање"),
        },
      )
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success("Видот на обврска е успешно креиран")
          handleClose()
        },
        onError: () => toast.error("Грешка при креирање"),
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      {!isEditingUrl && (
        <DialogTrigger asChild>
          <Button className="gap-2" onClick={() => setInternalOpen(true)}>
            <RiAddLine className="size-4" />
            Додади вид на обврска
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-xl">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>
              {isEditing
                ? "Уреди вид на обврска"
                : "Додади нов вид на обврска"}
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Ажурирајте ги податоците за овој вид на обврска."
                : "Внесете ги податоците за новиот вид на обврска."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Име *</Label>
                <Input
                  id="name"
                  {...register("name")}
                  placeholder="Внесете име"
                  hasError={!!errors.name}
                />
                {errors.name && (
                  <p className="text-xs text-red-500">
                    {errors.name.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">Опис (опционално)</Label>
                <Input
                  id="description"
                  {...register("description")}
                  placeholder="Внесете опис"
                  hasError={!!errors.description}
                />
                {errors.description && (
                  <p className="text-xs text-red-500">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Икона *</Label>
                <Controller
                  name="icon"
                  control={control}
                  render={({ field }) => (
                    <IconPicker
                      value={field.value}
                      onChange={field.onChange}
                      hasError={!!errors.icon}
                    />
                  )}
                />
                {errors.icon && (
                  <p className="text-xs text-red-500">{errors.icon.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="typical_days">
                  Вообичаено времетраење (во денови) *
                </Label>
                <Input
                  id="typical_days"
                  {...register("typical_days")}
                  placeholder="пр. 5-7 или 10"
                  hasError={!!errors.typical_days}
                />
                {errors.typical_days && (
                  <p className="text-xs text-red-500">
                    {errors.typical_days.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isLoading}
            >
              Откажи
            </Button>
            <Button type="submit" isLoading={isLoading}>
              {isEditing ? "Зачувај промени" : "Додади вид на обврска"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
