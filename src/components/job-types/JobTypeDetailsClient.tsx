"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import {
  RiCheckLine,
  RiArrowRightSLine,
  RiListSettingsLine,
  RiAddLine,
} from "@remixicon/react"
import { toast } from "sonner"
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
  rectSortingStrategy,
} from "@dnd-kit/sortable"

import { useJobType, useUpdateJobType } from "@/query/useJobTypes"
import { useDeleteJobStep } from "@/query/useJobSteps"
import { api } from "@/lib/api"
import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import { Skeleton } from "@/components/Skeleton"
import { ModalJobStep } from "../job-steps/ModalJobStep"
import { DeleteJobStepDialog } from "../job-steps/DeleteJobStepDialog"
import { JobStep, JobStepWithAttributes } from "@/lib/api/types/JobType"
import { SortableStepItem } from "../job-steps/SortableStepItem"
import { JobStepAttributesSidePanel } from "../job-attributes/JobStepAttributesSidePanel"
import { IconPicker } from "./IconPicker"

interface JobTypeDetailsClientProps {
  jobTypeId: number
}

export function JobTypeDetailsClient({ jobTypeId }: JobTypeDetailsClientProps) {
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: jobType, isLoading } = useJobType(jobTypeId)
  const updateMutation = useUpdateJobType()
  const deleteJobStepMutation = useDeleteJobStep()

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [icon, setIcon] = useState("")
  const [typicalDays, setTypicalDays] = useState("")
  const [orderedSteps, setOrderedSteps] = useState<JobStepWithAttributes[]>([])

  const [stepModal, setStepModal] = useState<{
    isOpen: boolean
    editingStep: JobStepWithAttributes | null
  }>({
    isOpen: false,
    editingStep: null,
  })

  const [deleteStepDialog, setDeleteStepDialog] = useState<{
    isOpen: boolean
    step: JobStepWithAttributes | null
  }>({
    isOpen: false,
    step: null,
  })

  const [activeStepPanelId, setActiveStepPanelId] = useState<number | null>(null)

  const activeStep = useMemo(() => {
    return jobType?.steps?.find((s) => s.id === activeStepPanelId) || null
  }, [jobType?.steps, activeStepPanelId])

  useEffect(() => {
    if (jobType) {
      setName(jobType.name || "")
      setDescription(jobType.description || "")
      setIcon(jobType.icon || "")
      setTypicalDays(jobType.typical_days || "")

      if (jobType.steps) {
        const sorted = [...jobType.steps].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        setOrderedSteps(sorted)
      }
    }
  }, [jobType])

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    
    if (over && active.id !== over.id) {
      const oldIndex = orderedSteps.findIndex((s) => s.id === active.id)
      const newIndex = orderedSteps.findIndex((s) => s.id === over.id)
      
      const newItems = arrayMove(orderedSteps, oldIndex, newIndex)
      setOrderedSteps(newItems)
      
      const changes = newItems
        .map((step, index) => ({
          id: step.id,
          new_sort_order: index,
          old_sort_order: step.sort_order,
        }))
        .filter((c) => c.new_sort_order !== c.old_sort_order)
      
      if (changes.length > 0) {
        try {
          // Fire API updates in background so UI feels instant
          await Promise.all(
            changes.map((c) =>
              api.jobSteps.updateJobStep(c.id, { sort_order: c.new_sort_order })
            )
          )
          queryClient.invalidateQueries({ queryKey: ["job-types"] })
          toast.success("Редоследот е зачуван")
        } catch (error) {
          toast.error("Грешка при зачувување на редоследот")
          if (jobType?.steps) {
            setOrderedSteps([...jobType.steps].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
          }
        }
      }
    }
  }

  const handleSaveBasic = async () => {
    if (typicalDays && !/^\d+(\s*[-–]\s*\d+)?$/.test(typicalDays)) {
      toast.error("Времетраењето мора да биде број или опсег, пр. 5 или 5-7")
      return
    }
    try {
      await updateMutation.mutateAsync({
        id: jobTypeId,
        data: {
          name,
          description: description || null,
          ...(icon ? { icon } : {}),
          ...(typicalDays ? { typical_days: typicalDays } : {}),
        },
      })
      toast.success("Основните податоци се зачувани")
    } catch (error) {
      toast.error("Грешка при зачувување")
    }
  }

  if (isLoading || !jobType) {
    return (
      <div className="space-y-10">
        <Skeleton className="h-32 w-full rounded-md" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Skeleton className="h-24 rounded-md" />
          <Skeleton className="h-24 rounded-md" />
          <Skeleton className="h-24 rounded-md" />
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-10">
        {/* 1. SECTION: BASIC DATA */}
        <div className="space-y-4">
          <div className="border-b border-gray-200 pb-2 dark:border-gray-800">
            <h3 className="text-base font-medium text-gray-900 dark:text-gray-100">
              Основни информации
            </h3>
            <p className="text-sm text-gray-500">
              Основни податоци за видот на обврска.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Име</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-gray-50/50 focus:bg-white dark:bg-gray-900/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Опис</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-gray-50/50 focus:bg-white dark:bg-gray-900/50"
              />
            </div>

            <div className="space-y-2">
              <Label>Икона</Label>
              <IconPicker value={icon} onChange={setIcon} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="typical_days">
                Вообичаено времетраење (во денови)
              </Label>
              <Input
                id="typical_days"
                value={typicalDays}
                onChange={(e) => setTypicalDays(e.target.value)}
                placeholder="пр. 5-7 или 10"
                className="bg-gray-50/50 focus:bg-white dark:bg-gray-900/50"
              />
            </div>
          </div>
        </div>

        {/* 2. SECTION: STEPS */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-gray-200 pb-2 dark:border-gray-800">
            <div>
              <h3 className="text-base font-medium text-gray-900 dark:text-gray-100">
                Чекори
              </h3>
              <p className="text-sm text-gray-500">
                Дефинирани чекори и нивни атрибути за овој вид на обврска.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={orderedSteps.map((s) => s.id)}
                strategy={rectSortingStrategy}
              >
                {orderedSteps.map((step) => (
                  <SortableStepItem
                    key={step.id}
                    step={step}
                    onClick={() => setActiveStepPanelId(step.id)}
                  />
                ))}
              </SortableContext>
            </DndContext>

            <button
              onClick={() => setStepModal({ isOpen: true, editingStep: null })}
              className="group flex items-center gap-3 rounded-md border-2 border-dashed border-gray-200 p-4 text-gray-400 transition-all hover:border-primary-600 hover:text-primary-600 dark:border-gray-800 dark:hover:border-primary-500"
            >
              <div className="flex size-10 items-center justify-center rounded bg-gray-50/50 text-gray-400 group-hover:bg-primary-50 group-hover:text-primary-600 dark:bg-gray-900/50 dark:group-hover:bg-primary-900/20 dark:group-hover:text-primary-400">
                <RiAddLine className="size-5" />
              </div>
              <span className="text-sm font-medium">Додади чекор</span>
            </button>
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-6 dark:border-gray-800">
          <Button variant="secondary" onClick={() => router.back()}>
            Назад
          </Button>
          <Button
            onClick={handleSaveBasic}
            isLoading={updateMutation.isPending}
            className="bg-primary-600 hover:bg-primary-700"
          >
            <RiCheckLine className="-ml-1 mr-2 size-5" />
            Зачувај промени
          </Button>
        </div>
      </div>

      <ModalJobStep
        jobTypeId={jobTypeId}
        isOpen={stepModal.isOpen}
        onClose={() => setStepModal((prev) => ({ ...prev, isOpen: false }))}
        editingStep={stepModal.editingStep}
      />

      <DeleteJobStepDialog
        open={deleteStepDialog.isOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setDeleteStepDialog({ isOpen: false, step: null })
        }}
        step={deleteStepDialog.step}
        isLoading={deleteJobStepMutation.isPending}
        onConfirm={async () => {
          if (deleteStepDialog.step) {
            await deleteJobStepMutation.mutateAsync(deleteStepDialog.step.id)
            toast.success("Чекорот е успешно избришан")
            setDeleteStepDialog({ isOpen: false, step: null })
            setActiveStepPanelId(null)
          }
        }}
      />

      <JobStepAttributesSidePanel
        open={!!activeStepPanelId}
        onOpenChange={(isOpen) => {
          if (!isOpen) setActiveStepPanelId(null)
        }}
        step={activeStep}
        onEditStepName={(step) => {
          setStepModal({ isOpen: true, editingStep: step })
        }}
        onDeleteStep={(step) => {
          setDeleteStepDialog({ isOpen: true, step })
        }}
      />
    </>
  )
}
