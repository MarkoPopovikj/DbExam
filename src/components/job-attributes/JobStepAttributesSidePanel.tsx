"use client"

import { useState, useEffect, useMemo } from "react"
import { RiAddLine, RiPencilLine, RiDeleteBinLine } from "@remixicon/react"
import { toast } from "sonner"
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/Drawer"
import { Button } from "@/components/Button"
import { JobStepWithAttributes } from "@/lib/api/types/JobType"
import { JobAttribute } from "@/lib/api/types/JobAttribute"
import { useDeleteJobAttribute } from "@/query/useJobAttributes"
import { useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"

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

import { SortableJobAttributeRow } from "./SortableJobAttributeRow"
import { ModalJobAttribute } from "./ModalJobAttribute"
import { DeleteJobAttributeDialog } from "./DeleteJobAttributeDialog"

interface JobStepAttributesSidePanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  step: JobStepWithAttributes | null
  onEditStepName: (step: JobStepWithAttributes) => void
  onDeleteStep: (step: JobStepWithAttributes) => void
}

export function JobStepAttributesSidePanel({
  open,
  onOpenChange,
  step,
  onEditStepName,
  onDeleteStep,
}: JobStepAttributesSidePanelProps) {
  const queryClient = useQueryClient()
  const deleteMutation = useDeleteJobAttribute()

  const [localAttributes, setLocalAttributes] = useState<JobAttribute[]>([])
  const [isSavingOrder, setIsSavingOrder] = useState(false)
  const [hasOrderChanged, setHasOrderChanged] = useState(false)

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAttribute, setEditingAttribute] = useState<JobAttribute | null>(null)

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [attributeToDelete, setAttributeToDelete] = useState<JobAttribute | null>(null)

  const nextSortOrder = useMemo(() => {
    if (localAttributes.length === 0) return 1
    return Math.max(...localAttributes.map((a) => a.sort_order ?? 0)) + 1
  }, [localAttributes])

  useEffect(() => {
    if (step?.attributes) {
      const sorted = [...step.attributes].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
      )
      setLocalAttributes(sorted)
      setHasOrderChanged(false)
    } else {
      setLocalAttributes([])
    }
  }, [step])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      setLocalAttributes((items) => {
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
      const changes = localAttributes
        .map((attr, index) => ({
          id: attr.id,
          new_sort_order: index + 1,
          old_sort_order: attr.sort_order,
        }))
        .filter((c) => c.new_sort_order !== c.old_sort_order)

      await Promise.all(
        changes.map((c) =>
          api.jobAttributes.updateJobAttribute(c.id, { sort_order: c.new_sort_order })
        )
      )
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
      toast.success("Редоследот е успешно зачуван")
      setHasOrderChanged(false)
    } catch (error) {
      toast.error("Грешка при зачувување на редоследот")
    } finally {
      setIsSavingOrder(false)
    }
  }

  const handleClose = () => onOpenChange(false)

  const handleConfirmDelete = async () => {
    if (!attributeToDelete) return
    try {
      await deleteMutation.mutateAsync(attributeToDelete.id)
      toast.success("Атрибутот е успешно избришан")
      setIsDeleteDialogOpen(false)
      setAttributeToDelete(null)
    } catch (error) {
      toast.error("Грешка при бришење на атрибутот")
    }
  }

  if (!step) return null

  return (
    <>
      <Drawer open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DrawerContent className="flex h-full flex-col overflow-hidden sm:max-w-2xl">
        <DrawerHeader className="border-b border-gray-100 dark:border-gray-800">
          <DrawerTitle className="text-lg font-semibold">
            Чекор: {step.step_name}
          </DrawerTitle>
        </DrawerHeader>

        <DrawerBody className="flex-1 overflow-y-auto">
          <div className="space-y-8">
            <div className="rounded-md border border-gray-200 p-4 dark:border-gray-800">
              <h3 className="mb-4 font-medium text-gray-900 dark:text-gray-100">
                Општи информации
              </h3>
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-gray-600 dark:text-gray-400">Име</span>
                  <span className="font-medium text-gray-900 dark:text-gray-50">
                    {step.step_name}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-gray-600 dark:text-gray-400">Дефинирани атрибути</span>
                  <span className="font-medium text-gray-900 dark:text-gray-50">
                    {step.attributes?.length || 0}
                  </span>
                </div>
              </div>
            </div>

            <section>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-gray-100">
                    Атрибути
                  </h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Атрибути за овој чекор. Повлечете за промена на редоследот.
                  </p>
                </div>
                <Button onClick={() => setIsModalOpen(true)}>
                  <RiAddLine className="-ml-1 mr-1 h-4 w-4" />
                  Додади
                </Button>
              </div>

              <div className="rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
                {localAttributes.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-gray-500">
                      Нема дефинирани атрибути за овој чекор.
                    </p>
                  </div>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={localAttributes.map((v) => v.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="flex flex-col">
                        {localAttributes.map((attribute) => (
                          <SortableJobAttributeRow
                            key={attribute.id}
                            attribute={attribute}
                            onEdit={(attr) => {
                              setEditingAttribute(attr)
                              setIsModalOpen(true)
                            }}
                            onDelete={(e, attr) => {
                              e.stopPropagation()
                              setAttributeToDelete(attr)
                              setIsDeleteDialogOpen(true)
                            }}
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
                  disabled={!hasOrderChanged || isSavingOrder}
                  className="w-full font-medium"
                >
                  Зачувај редослед
                </Button>
              </div>
            </section>
          </div>
        </DrawerBody>

        <div className="border-t border-gray-100 bg-gray-50/50 pt-4 dark:border-gray-800 dark:bg-gray-950/50">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              variant="secondary"
              onClick={() => onEditStepName(step)}
              className="w-full gap-2 sm:w-auto"
            >
              <RiPencilLine className="size-4" />
              Уреди чекор
            </Button>
            
            <div className="flex w-full gap-2 sm:w-auto">
              <Button
                variant="destructive"
                onClick={() => onDeleteStep(step)}
                className="w-full gap-2 sm:w-auto"
              >
                <RiDeleteBinLine className="size-4" />
                Избриши чекор
              </Button>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>

      <ModalJobAttribute
        open={isModalOpen}
        onOpenChange={(isOpen) => {
          setIsModalOpen(isOpen)
          if (!isOpen) setEditingAttribute(null)
        }}
        jobStepId={step.id}
        initialData={editingAttribute}
        nextSortOrder={nextSortOrder}
      />

      <DeleteJobAttributeDialog
        open={isDeleteDialogOpen}
        onOpenChange={(isOpen) => {
          setIsDeleteDialogOpen(isOpen)
          if (!isOpen) setAttributeToDelete(null)
        }}
        attribute={attributeToDelete}
        onConfirm={handleConfirmDelete}
        isLoading={deleteMutation.isPending}
      />
    </>
  )
}
