"use client"

import { useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/Dialog"
import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/Select"
import { Checkbox } from "@/components/Checkbox"
import { JobAttribute } from "@/lib/api/types/JobAttribute"
import { CreateJobAttributeBody } from "@/lib/api/modules/jobAttribute"
import { useLookupDictionaries } from "@/query/useLookupDictionaries"
import {
  useCreateJobAttribute,
  useUpdateJobAttribute,
} from "@/query/useJobAttributes"
import { toast } from "sonner"
import {
  RiEdit2Line,
  RiListUnordered,
  RiCloseLine,
} from "@remixicon/react"

const schema = z.object({
  name: z.string().min(1, "Името на атрибутот е задолжително"),
  description: z.string().optional().nullable(),
  attribute_data_type: z.enum(["STRING", "NUMERIC", "BOOLEAN", "LOOKUP", "FILE"]),
  lookup_dictionary_id: z.number().int().positive().optional().nullable(),
  is_required: z.boolean(),
})

type FormData = z.infer<typeof schema>

interface ModalJobAttributeProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobStepId: number
  initialData?: JobAttribute | null
  nextSortOrder: number
}

export function ModalJobAttribute({
  open,
  onOpenChange,
  jobStepId,
  initialData,
  nextSortOrder,
}: ModalJobAttributeProps) {
  const isEditing = !!initialData

  const { data: dictData } = useLookupDictionaries({ limit: 100 })
  const dictionaries = dictData?.dictionaries || []

  const createMutation = useCreateJobAttribute()
  const updateMutation = useUpdateJobAttribute()
  const isLoading = createMutation.isPending || updateMutation.isPending

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      attribute_data_type: "STRING",
      lookup_dictionary_id: null,
      is_required: false,
    },
  })

  const selectedType = watch("attribute_data_type")

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          name: initialData.name,
          description: initialData.description || "",
          attribute_data_type: initialData.attribute_data_type,
          lookup_dictionary_id: initialData.lookup_dictionary_id,
          is_required: initialData.is_required,
        })
      } else {
        reset({
          name: "",
          description: "",
          attribute_data_type: "STRING",
          lookup_dictionary_id: null,
          is_required: false,
        })
      }
    }
  }, [open, initialData, reset])

  useEffect(() => {
    if (selectedType !== "LOOKUP") {
      setValue("lookup_dictionary_id", null)
    }
  }, [selectedType, setValue])

  const handleClose = () => onOpenChange(false)

  const handleFormSubmit = async (values: FormData) => {
    try {
      const payload: CreateJobAttributeBody = {
        job_step_id: jobStepId,
        name: values.name,
        description: values.description || null,
        attribute_data_type: values.attribute_data_type,
        lookup_dictionary_id:
          values.attribute_data_type === "LOOKUP"
            ? values.lookup_dictionary_id
            : null,
        is_required: values.is_required,
        sort_order: initialData?.sort_order ?? nextSortOrder,
      }

      if (isEditing && initialData) {
        await updateMutation.mutateAsync({
          id: initialData.id,
          data: payload,
        })
        toast.success("Атрибутот е успешно ажуриран")
      } else {
        await createMutation.mutateAsync(payload)
        toast.success("Атрибутот е успешно креиран")
      }
      handleClose()
    } catch (error) {
      toast.error("Грешка при зачувување")
    }
  }

  return (
    <Dialog open={open} onOpenChange={(val) => !val && handleClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/20">
                {isEditing ? (
                  <RiEdit2Line className="h-5 w-5 text-primary-600" />
                ) : (
                  <RiListUnordered className="h-5 w-5 text-primary-600" />
                )}
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold">
                  {isEditing ? "Уреди атрибут" : "Додади атрибут"}
                </DialogTitle>
                <p className="text-sm text-gray-600">
                  {isEditing
                    ? "Ажурирајте ги поставките за овој атрибут"
                    : "Внесете ги податоците за новиот атрибут"}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-8 w-8 p-0"
            >
              <RiCloseLine className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="mt-6 space-y-6"
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Име на атрибут *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="Внесете име"
                hasError={!!errors.name}
              />
              {errors.name && (
                <span className="text-xs text-red-500">
                  {errors.name.message}
                </span>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Опис (опционално)</Label>
              <Input
                id="description"
                {...register("description")}
                placeholder="Внесете опис"
                hasError={!!errors.description}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Тип на податок *</Label>
            <Controller
              name="attribute_data_type"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isLoading || isEditing}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Изберете тип" />
                  </SelectTrigger>
                  <SelectContent className="z-[5000]">
                    <SelectItem value="STRING">Текст (STRING)</SelectItem>
                    <SelectItem value="NUMERIC">Број (NUMERIC)</SelectItem>
                    <SelectItem value="BOOLEAN">Логички (BOOLEAN)</SelectItem>
                    <SelectItem value="LOOKUP">Речник (LOOKUP)</SelectItem>
                    <SelectItem value="FILE">Датотека (FILE)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {selectedType === "LOOKUP" && (
            <div className="animate-in fade-in slide-in-from-top-1 space-y-2">
              <Label>Речник за вредности *</Label>
              <Controller
                name="lookup_dictionary_id"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value?.toString() || ""}
                    onValueChange={(val) =>
                      field.onChange(val ? Number(val) : null)
                    }
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Изберете речник..." />
                    </SelectTrigger>
                    <SelectContent className="z-[5000]">
                      {dictionaries.map((dict) => (
                        <SelectItem key={dict.id} value={dict.id.toString()}>
                          {dict.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          )}

          <div className="flex items-center space-x-3 rounded-md bg-gray-50 p-3 dark:bg-gray-900/50">
            <Controller
              name="is_required"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="is_required"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isLoading}
                />
              )}
            />
            <Label
              htmlFor="is_required"
              className="cursor-pointer text-sm font-medium"
            >
              Задолжителен атрибут за внес
            </Label>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isLoading}
              className="h-10 flex-1 font-medium"
            >
              Откажи
            </Button>
            <Button
              type="submit"
              isLoading={isLoading}
              className="h-10 flex-1 bg-primary-600 font-medium hover:bg-primary-700"
            >
              {isEditing ? "Зачувај промени" : "Додади атрибут"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
