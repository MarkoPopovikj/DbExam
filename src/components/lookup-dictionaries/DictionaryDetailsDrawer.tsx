"use client"

import { useState, useEffect } from "react"
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/Drawer"
import { Button } from "@/components/Button"
import { LookupDictionary } from "@/lib/api/types/LookupDictionary"
import { LookupValue } from "@/lib/api/types/LookupValue"
import { RiAddLine } from "@remixicon/react"
import { useLookupValues, useUpdateLookupValue } from "@/query/useLookupValues"
import { Skeleton } from "@/components/Skeleton"
import { ModalValue } from "../lookup-values/ModalValue"
import { DeleteValueDialog } from "../lookup-values/DeleteValueDialog"
import { SortableValueRow } from "../lookup-values/SortableValueRow"
import { toast } from "sonner"
import { getLocalizedText } from "@/lib/utils/localized"

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"

interface DictionaryDetailsDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  dictionary: LookupDictionary
}

const SummaryItem = ({
  label,
  value,
}: {
  label: string
  value?: string | number | null
}) => (
  <div className="flex justify-between gap-4">
    <span className="shrink-0 text-sm text-gray-600 dark:text-gray-400">
      {label}
    </span>
    <p className="text-right text-sm font-medium text-gray-900 dark:text-gray-50">
      {value ?? "—"}
    </p>
  </div>
)

export function DictionaryDetailsDrawer({
  open,
  onOpenChange,
  dictionary,
}: DictionaryDetailsDrawerProps) {
  const language = "mk"

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingValue, setEditingValue] = useState<LookupValue | null>(null)
  const [valueToDelete, setValueToDelete] = useState<LookupValue | null>(null)

  const [localValues, setLocalValues] = useState<LookupValue[]>([])
  const [isSavingOrder, setIsSavingOrder] = useState(false)
  const [hasOrderChanged, setHasOrderChanged] = useState(false)

  const nameMk = getLocalizedText(dictionary.name, language, "Н/Д")
  const descMk = getLocalizedText(dictionary.description, language, "Нема опис")

  const { data, isLoading } = useLookupValues(dictionary.id)
  const updateMutation = useUpdateLookupValue(dictionary.id)

  useEffect(() => {
    if (data) {
      const sorted = [...data].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
      )
      setLocalValues(sorted)
      setHasOrderChanged(false)
    } else {
      setLocalValues([])
    }
  }, [data])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      setLocalValues((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
      setHasOrderChanged(true)
    }
  }

  const handleSaveOrder = async () => {
    setIsSavingOrder(true)
    try {
      await Promise.all(
        localValues.map((val, index) => {
          if (val.sort_order !== index + 1) {
            return updateMutation.mutateAsync({
              id: val.id,
              data: { sort_order: index + 1 },
            })
          }
          return Promise.resolve()
        }),
      )
      toast.success("Редоследот е зачуван")
      setHasOrderChanged(false)
    } catch (error) {
      toast.error("Грешка при зачувување на редоследот")
    } finally {
      setIsSavingOrder(false)
    }
  }

  const handleAddClick = () => {
    setEditingValue(null)
    setIsModalOpen(true)
  }

  const handleEditClick = (value: LookupValue) => {
    setEditingValue(value)
    setIsModalOpen(true)
  }

  const handleDeleteClick = (e: React.MouseEvent, value: LookupValue) => {
    e.stopPropagation()
    setValueToDelete(value)
  }

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="overflow-x-hidden sm:max-w-lg">
          <DrawerHeader>
            <DrawerTitle>Детали за речник</DrawerTitle>
          </DrawerHeader>

          <DrawerBody className="-mx-6 space-y-6 px-6 pb-6">
            <div className="rounded-md border border-gray-200 p-4 dark:border-gray-800">
              <h3 className="mb-4 font-medium text-gray-900 dark:text-gray-100">
                Општи информации
              </h3>
              <div className="space-y-4">
                <SummaryItem label="Име" value={nameMk} />
                <SummaryItem label="Опис" value={descMk} />
                <SummaryItem
                  label="Вкупно вредности"
                  value={isLoading ? "..." : localValues.length}
                />
              </div>
            </div>

            <div className="flex flex-col rounded-md border border-gray-200 p-4 dark:border-gray-800">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-gray-100">
                    Вредности на речникот
                  </h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Управувајте со достапните опции. Повлечете за промена на
                    редоследот.
                  </p>
                </div>
                <Button onClick={handleAddClick}>
                  <RiAddLine className="-ml-1 mr-1 h-4 w-4" />
                  Додади
                </Button>
              </div>

              <div className="rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
                {isLoading ? (
                  <div className="flex flex-col">
                    {[...Array(3)].map((_, i) => (
                      <div
                        key={i}
                        className="flex h-12 items-center border-b border-gray-100 px-3 last:border-0 dark:border-gray-800"
                      >
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    ))}
                  </div>
                ) : localValues.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-gray-500">
                      Нема додадено вредности.
                    </p>
                  </div>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={localValues.map((v) => v.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="flex flex-col">
                        {localValues.map((value) => (
                          <SortableValueRow
                            key={value.id}
                            value={value}
                            displayText={
                              getLocalizedText(value.name, language, "—")
                            }
                            onEdit={handleEditClick}
                            onDelete={handleDeleteClick}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </div>

              <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-800">
                <Button
                  onClick={handleSaveOrder}
                  isLoading={isSavingOrder}
                  disabled={!hasOrderChanged}
                  className="w-full font-medium"
                >
                  Зачувај редослед
                </Button>
              </div>
            </div>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      <ModalValue
        dictionaryId={dictionary.id}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingValue(null)
        }}
        editingValue={editingValue}
      />

      <DeleteValueDialog
        dictionaryId={dictionary.id}
        isOpen={!!valueToDelete}
        onClose={() => setValueToDelete(null)}
        value={valueToDelete}
      />
    </>
  )
}
