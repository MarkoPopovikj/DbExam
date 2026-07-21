"use client"

import { Button } from "@/components/Button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/Dialog"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import { toast } from "sonner"
import {
  useCreateLookupDictionary,
  useUpdateLookupDictionary,
  useLookupDictionaries,
} from "@/query/useLookupDictionaries"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  RiAddLine,
  RiBook3Line,
  RiCloseLine,
  RiEdit2Line,
} from "@remixicon/react"
import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useRouter, useSearchParams } from "next/navigation"

const dictionarySchema = z.object({
  name: z.string().min(1, "Името е задолжително"),
  description: z.string().optional(),
})

type DictionaryFormData = z.infer<typeof dictionarySchema>

export function ModalDictionary() {
  const router = useRouter()
  const searchParams = useSearchParams()

  // URL State for Editing
  const editId = searchParams.get("edit")
  const isEditingUrl = !!editId

  // Local State for Adding
  const [internalOpen, setInternalOpen] = useState(false)

  // The modal is open if the user clicked "Add" OR if there is an `edit` ID in the URL
  const isOpen = internalOpen || isEditingUrl

  const [internalMode, setInternalMode] = useState<"add" | "edit">("add")
  const isEditing = internalMode === "edit"

  const createMutation = useCreateLookupDictionary()
  const updateMutation = useUpdateLookupDictionary()
  const isPending = createMutation.isPending || updateMutation.isPending
  const hasError = createMutation.isError || updateMutation.isError

  // Fetch the dictionary from cache if we are editing
  const { data } = useLookupDictionaries()
  const editingDict = data?.dictionaries?.find((d) => d.id === Number(editId))

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<DictionaryFormData>({
    resolver: zodResolver(dictionarySchema),
    mode: "onSubmit",
    defaultValues: {
      name: "",
      description: "",
    },
  })

  // Populate form when opening in Edit mode, or reset when opening in Add mode
  useEffect(() => {
    if (isOpen) {
      const mode = isEditingUrl ? "edit" : "add"
      setInternalMode(mode)
      if (mode === "edit" && editingDict) {
        reset({
          name: editingDict.name || "",
          description: editingDict.description || "",
        })
      } else if (mode === "add") {
        reset({
          name: "",
          description: "",
        })
      }
    }
  }, [isOpen, isEditingUrl, editingDict, reset])

  const handleClose = () => {
    setInternalOpen(false)
    if (isEditingUrl) {
      const params = new URLSearchParams(searchParams)
      params.delete("edit")
      router.push(`?${params.toString()}`, { scroll: false })
    }
  }

  const onSubmit = async (data: DictionaryFormData) => {
    try {
      if (isEditing && editId) {
        await updateMutation.mutateAsync({
          id: Number(editId),
          data: data as any,
        })
        toast.success("Речникот е успешно ажуриран")
      } else {
        await createMutation.mutateAsync(data as any)
        toast.success("Речникот е успешно креиран")
      }
      handleClose()
    } catch (error) {
      toast.error(
        isEditing
          ? "Грешка при ажурирање"
          : "Грешка при креирање",
      )
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      {/* Trigger is ONLY shown/used for the "Add" button */}
      {!isEditing && (
        <DialogTrigger asChild>
          <Button className="gap-2" onClick={() => setInternalOpen(true)}>
            <RiAddLine className="size-4" />
            {"Додади речник"}
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/20">
                {isEditing ? (
                  <RiEdit2Line className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                ) : (
                  <RiBook3Line className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                )}
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold text-gray-900 dark:text-gray-50">
                  {isEditing
                    ? "Уреди речник"
                    : "Додади нов речник"}
                </DialogTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {isEditing
                    ? "Ажурирајте ги податоците за овој речник"
                    : "Креирај нов речник за паѓачки менија"}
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
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Име на речник *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="Внесете име на речник"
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

            <div className="space-y-2">
              <Label htmlFor="description">Опис</Label>
              <Input
                id="description"
                {...register("description")}
                placeholder="Внесете опис"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isPending}
              className="h-11 flex-1 font-medium"
            >
              {"Откажи"}
            </Button>
            <Button
              type="submit"
              isLoading={isPending}
              className={`h-11 flex-1 font-medium ${
                hasError
                  ? "bg-red-600 hover:bg-red-700 focus:ring-red-500"
                  : "bg-primary-600 hover:bg-primary-700 focus:ring-primary-500"
              }`}
            >
              {isPending
                ? "Се зачувува..."
                : isEditing
                  ? "Зачувај промени"
                  : "Креирај речник"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
