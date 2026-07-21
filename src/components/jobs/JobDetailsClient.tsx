"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { RiPencilLine } from "@remixicon/react"
import { useJobAllAttributes } from "@/query/useJobs"
import { useJobSteps } from "@/query/useJobSteps"
import { Skeleton } from "@/components/Skeleton"
import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { PageHeader } from "@/components/PageHeader"
import { JobCreatorCard } from "./JobCreatorCard"
import { JobStatusControl } from "./JobStatusControl"
import { JobEventsTimeline } from "./JobEventsTimeline"
import { JobAttributeEditDrawer } from "./JobAttributeEditDrawer"
import { JobFileValue } from "./JobFileValue"
import { JOB_STATUS_LABELS, JOB_STATUS_STYLES } from "./columns"
import { cx } from "@/lib/utils"
import type { JobAttributeWithValue } from "@/lib/api/types/Job"
import type { JobStep } from "@/lib/api/types/JobStep"

interface Props {
  jobId: number
}

function formatAttributeValue(attr: JobAttributeWithValue): React.ReactNode {
  const v = attr.filled_value
  if (!v) return <span className="text-gray-400 dark:text-gray-500">—</span>

  switch (attr.attribute_data_type) {
    case "STRING":
      return v.value_string ?? <span className="text-gray-400 dark:text-gray-500">—</span>
    case "NUMERIC":
      return v.value_numeric !== null
        ? String(v.value_numeric)
        : <span className="text-gray-400 dark:text-gray-500">—</span>
    case "BOOLEAN":
      return v.value_boolean !== null
        ? (v.value_boolean ? "Да" : "Не")
        : <span className="text-gray-400 dark:text-gray-500">—</span>
    case "LOOKUP":
      return v.lookup_value_name ?? <span className="text-gray-400 dark:text-gray-500">—</span>
    default:
      return <span className="text-gray-400 dark:text-gray-500">—</span>
  }
}

interface StepGroup {
  stepId: number
  stepName: string
  attributes: JobAttributeWithValue[]
}

function buildStepGroups(
  attributes: JobAttributeWithValue[],
  steps: JobStep[],
): StepGroup[] {
  const stepMap = new Map<number, JobStep>(steps.map((s) => [s.id, s]))

  const groups = new Map<number, JobAttributeWithValue[]>()
  for (const attr of attributes) {
    const g = groups.get(attr.job_step_id) ?? []
    g.push(attr)
    groups.set(attr.job_step_id, g)
  }

  for (const attrs of groups.values()) {
    attrs.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }

  const knownIds = [...groups.keys()]
    .filter((id) => stepMap.has(id))
    .sort((a, b) => (stepMap.get(a)!.sort_order ?? 0) - (stepMap.get(b)!.sort_order ?? 0))

  const unknownIds = [...groups.keys()].filter((id) => !stepMap.has(id))

  return [...knownIds, ...unknownIds].map((stepId) => ({
    stepId,
    stepName: stepMap.get(stepId)?.step_name ?? `Чекор #${stepId}`,
    attributes: groups.get(stepId)!,
  }))
}

export function JobDetailsClient({ jobId }: Props) {
  const router = useRouter()
  const { data: job, isLoading: jobLoading } = useJobAllAttributes(jobId)
  const { data: steps, isLoading: stepsLoading } = useJobSteps(
    job ? { job_type_id: job.job_type_id } : undefined,
  )

  const [editingAttribute, setEditingAttribute] =
    useState<JobAttributeWithValue | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const openEdit = (attr: JobAttributeWithValue) => {
    setEditingAttribute(attr)
    setDrawerOpen(true)
  }

  const stepGroups = useMemo(
    () => buildStepGroups(job?.attributes ?? [], steps ?? []),
    [job?.attributes, steps],
  )

  if (jobLoading || !job) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48 rounded-md" />
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-20 w-full rounded-lg" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-16 rounded-lg" />
          <Skeleton className="h-16 rounded-lg" />
          <Skeleton className="h-16 rounded-lg" />
          <Skeleton className="h-16 rounded-lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={`Обврска #${job.id}`}
        subtitle={job.job_type_name}
        backHref="/admin/jobs/list"
      />

      {/* Overview card */}
      <Card className="p-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Статус
            </p>
            <span
              className={cx(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium",
                JOB_STATUS_STYLES[job.job_status] ?? "bg-gray-100 text-gray-800",
              )}
            >
              {JOB_STATUS_LABELS[job.job_status] ?? job.job_status}
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Вид на обврска
            </p>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
              {job.job_type_name}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Креирано
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {format(new Date(job.created_on), "dd.MM.yyyy HH:mm")}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Последно ажурирање
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {format(new Date(job.updated_on), "dd.MM.yyyy HH:mm")}
            </p>
          </div>
        </div>

        {/* Status change */}
        <div className="mt-5 border-t border-gray-100 pt-4 dark:border-gray-800">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Промени статус
          </p>
          <JobStatusControl jobId={job.id} currentStatus={job.job_status} />
        </div>
      </Card>

      {/* Creator */}
      <div className="space-y-2">
        <h3 className="border-b border-gray-200 pb-2 text-sm font-medium text-gray-900 dark:border-gray-800 dark:text-gray-100">
          Корисник
        </h3>
        <JobCreatorCard userId={job.user_id} />
      </div>

      {/* Attributes grouped by step */}
      <div className="space-y-2">
        <h3 className="border-b border-gray-200 pb-2 text-sm font-medium text-gray-900 dark:border-gray-800 dark:text-gray-100">
          Атрибути
        </h3>

        {stepsLoading ? (
          <div className="space-y-6">
            <div className="space-y-3">
              <Skeleton className="h-5 w-32 rounded" />
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Skeleton className="h-16 rounded-lg" />
                <Skeleton className="h-16 rounded-lg" />
              </div>
            </div>
            <div className="space-y-3">
              <Skeleton className="h-5 w-40 rounded" />
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Skeleton className="h-16 rounded-lg" />
                <Skeleton className="h-16 rounded-lg" />
              </div>
            </div>
          </div>
        ) : stepGroups.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Нема дефинирани атрибути за овој вид на обврска.
          </p>
        ) : (
          <div className="space-y-6">
            {stepGroups.map(({ stepId, stepName, attributes }) => (
              <div key={stepId} className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {stepName}
                </h4>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {attributes.map((attr) => (
                    <Card key={attr.id} className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                          {attr.name}
                          {attr.is_required && (
                            <span className="ml-1 text-red-500">*</span>
                          )}
                        </p>
                        <button
                          type="button"
                          onClick={() => openEdit(attr)}
                          aria-label={`Уреди ${attr.name}`}
                          className="-mr-1 -mt-1 rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                        >
                          <RiPencilLine className="size-4" />
                        </button>
                      </div>
                      {attr.attribute_data_type === "FILE" ? (
                        <div className="mt-2">
                          <JobFileValue value={attr.filled_value} />
                        </div>
                      ) : (
                        <p className="mt-1 text-sm text-gray-900 dark:text-gray-50">
                          {formatAttributeValue(attr)}
                        </p>
                      )}
                      {attr.description && (
                        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                          {attr.description}
                        </p>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status history */}
      <div className="space-y-2">
        <h3 className="border-b border-gray-200 pb-2 text-sm font-medium text-gray-900 dark:border-gray-800 dark:text-gray-100">
          Историја на статуси
        </h3>
        <JobEventsTimeline events={job.job_events ?? []} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end border-t border-gray-100 pt-6 dark:border-gray-800">
        <Button variant="secondary" onClick={() => router.back()}>
          Назад
        </Button>
      </div>

      {/* Edit drawer */}
      <JobAttributeEditDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        jobId={job.id}
        attribute={editingAttribute}
      />
    </div>
  )
}
