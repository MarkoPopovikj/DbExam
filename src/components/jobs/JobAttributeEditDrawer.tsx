"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/Drawer"
import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import { Checkbox } from "@/components/Checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/Select"
import {
  useCreateJobValue,
  useUpdateJobValue,
  useDeleteJobValue,
} from "@/query/useJobValues"
import { useLookupValues } from "@/query/useLookupValues"
import type { UpdateJobValueBody } from "@/lib/api/modules/jobValue"
import type { JobAttributeWithValue } from "@/lib/api/types/Job"

const TYPE_LABELS: Record<string, string> = {
  STRING: "Текст",
  NUMERIC: "Број",
  BOOLEAN: "Да / Не",
  LOOKUP: "Избор од речник",
  FILE: "Датотека",
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobId: number
  attribute: JobAttributeWithValue | null
}

export function JobAttributeEditDrawer({
  open,
  onOpenChange,
  jobId,
  attribute,
}: Props) {
  const createMutation = useCreateJobValue()
  const updateMutation = useUpdateJobValue()
  const deleteMutation = useDeleteJobValue()

  // 0 → disabled (non-LOOKUP attributes have a null dictionary id)
  const { data: lookupValues, isLoading: lookupLoading } = useLookupValues(
    attribute?.lookup_dictionary_id ?? 0,
  )

  const [stringValue, setStringValue] = useState("")
  const [numericValue, setNumericValue] = useState("")
  const [booleanValue, setBooleanValue] = useState(false)
  const [lookupValueId, setLookupValueId] = useState<number | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open && attribute) {
      const v = attribute.filled_value
      setStringValue(v?.value_string ?? "")
      setNumericValue(v?.value_numeric != null ? String(v.value_numeric) : "")
      setBooleanValue(v?.value_boolean ?? false)
      setLookupValueId(v?.lookup_value_id ?? null)
      setFile(null)
    }
  }, [open, attribute])

  if (!attribute) return null

  const v = attribute.filled_value
  const isFilled = v != null
  const canClear = !attribute.is_required && isFilled

  // Save always means "set a non-empty value" (create or update); Clear removes.
  // So Save is disabled while the input is empty — a required value can never be blanked.
  let isValid = false
  let hasChanges = false
  switch (attribute.attribute_data_type) {
    case "STRING":
      isValid = stringValue.trim() !== ""
      hasChanges = stringValue !== (v?.value_string ?? "")
      break
    case "NUMERIC":
      isValid = numericValue.trim() !== "" && !Number.isNaN(Number(numericValue))
      hasChanges =
        numericValue !== (v?.value_numeric != null ? String(v.value_numeric) : "")
      break
    case "BOOLEAN":
      isValid = true // a checkbox is never "empty"
      hasChanges = v?.value_boolean == null ? true : booleanValue !== v.value_boolean
      break
    case "LOOKUP":
      isValid = lookupValueId != null
      hasChanges = lookupValueId !== (v?.lookup_value_id ?? null)
      break
    case "FILE":
      isValid = file != null
      hasChanges = file != null
      break
  }
  const canSave = isValid && hasChanges && !submitting

  const handleSave = async () => {
    setSubmitting(true)
    try {
      // Scalar fields go in the multipart `data`; a FILE attribute sends the
      // actual file and the backend creates the document + links it server-side.
      const data: UpdateJobValueBody = {}
      switch (attribute.attribute_data_type) {
        case "STRING":
          data.value_string = stringValue
          break
        case "NUMERIC":
          data.value_numeric = Number(numericValue)
          break
        case "BOOLEAN":
          data.value_boolean = booleanValue
          break
        case "LOOKUP":
          data.lookup_value_id = lookupValueId
          break
        case "FILE":
          if (!file) return
          data.file = file
          break
      }

      if (isFilled) {
        await updateMutation.mutateAsync({ id: v!.id, data })
      } else {
        await createMutation.mutateAsync({
          job_id: jobId,
          job_attribute_id: attribute.id,
          ...data,
        })
      }
      toast.success("Вредноста е успешно зачувана")
      onOpenChange(false)
    } catch {
      toast.error("Грешка при зачувување на вредноста")
    } finally {
      setSubmitting(false)
    }
  }

  const handleClear = async () => {
    if (!v) return
    try {
      await deleteMutation.mutateAsync(v.id)
      toast.success("Вредноста е избришана")
      onOpenChange(false)
    } catch {
      toast.error("Грешка при бришење на вредноста")
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Уреди: {attribute.name}</DrawerTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {TYPE_LABELS[attribute.attribute_data_type] ??
              attribute.attribute_data_type}
            {attribute.is_required ? " · задолжително" : " · опционално"}
          </p>
        </DrawerHeader>

        <DrawerBody>
          <div className="space-y-3">
            <Label htmlFor="attr-value">
              Вредност{attribute.is_required && " *"}
            </Label>

            {attribute.attribute_data_type === "STRING" && (
              <Input
                id="attr-value"
                value={stringValue}
                onChange={(e) => setStringValue(e.target.value)}
                placeholder="Внесете вредност"
              />
            )}

            {attribute.attribute_data_type === "NUMERIC" && (
              <Input
                id="attr-value"
                type="number"
                step="0.01"
                value={numericValue}
                onChange={(e) => setNumericValue(e.target.value)}
                placeholder="Внесете број"
              />
            )}

            {attribute.attribute_data_type === "BOOLEAN" && (
              <div className="flex items-center gap-3 rounded-md bg-gray-50 p-3 dark:bg-gray-900/50">
                <Checkbox
                  id="attr-value"
                  checked={booleanValue}
                  onCheckedChange={(c) => setBooleanValue(c === true)}
                />
                <Label htmlFor="attr-value" className="cursor-pointer">
                  {booleanValue ? "Да" : "Не"}
                </Label>
              </div>
            )}

            {attribute.attribute_data_type === "LOOKUP" && (
              <Select
                value={lookupValueId != null ? String(lookupValueId) : ""}
                onValueChange={(val) =>
                  setLookupValueId(val ? Number(val) : null)
                }
                disabled={lookupLoading}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      lookupLoading ? "Се вчитува..." : "Изберете вредност..."
                    }
                  />
                </SelectTrigger>
                <SelectContent className="z-[5000]">
                  {(lookupValues ?? []).map((lv) => (
                    <SelectItem key={lv.id} value={String(lv.id)}>
                      {lv.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {attribute.attribute_data_type === "FILE" && (
              <div className="space-y-3">
                {v?.file_url && (
                  <a
                    href={v.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex text-sm text-primary-600 underline hover:text-primary-700 dark:text-primary-400"
                  >
                    Тековна датотека
                    {v.document_type ? ` (${v.document_type})` : ""}
                  </a>
                )}
                <Input
                  id="attr-value"
                  type="file"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {isFilled
                    ? "Изберете нова датотека за да ја замените тековната."
                    : "Изберете датотека за прикачување."}
                </p>
              </div>
            )}

            {attribute.description && (
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {attribute.description}
              </p>
            )}
          </div>
        </DrawerBody>

        <DrawerFooter className="sm:justify-between">
          <div>
            {canClear && (
              <Button
                variant="destructive"
                onClick={handleClear}
                isLoading={deleteMutation.isPending}
                loadingText="Се брише..."
              >
                Избриши вредност
              </Button>
            )}
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Откажи
            </Button>
            <Button
              onClick={handleSave}
              isLoading={submitting}
              disabled={!canSave}
              loadingText="Се зачувува..."
            >
              Зачувај
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
