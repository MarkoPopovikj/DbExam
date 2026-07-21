"use client"

import * as React from "react"
import { useQueryStates } from "nuqs"
import { Button } from "@/components/Button"
import { DataTableFilter } from "@/components/table/DataTableFilter"
import { useJobTypes } from "@/query/useJobTypes"
import { JobStatus } from "@/lib/api/types/Job"
import { JOB_STATUS_LABELS } from "./columns"

const STATUS_OPTIONS = (
  ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"] as JobStatus[]
).map((s) => ({ label: JOB_STATUS_LABELS[s], value: s }))

// Each DataTableFilter owns its own URL key (job_type_id / job_status) and writes
// it directly; JobTable reads those keys and resets pagination on change. The bar
// here only adds the job-type options and the clear-all affordance.
export function JobsFilterBar() {
  const { data } = useJobTypes({ limit: 100 })
  const jobTypes = data?.data ?? data?.jobTypes ?? data?.items ?? []

  const jobTypeOptions = React.useMemo(
    () => jobTypes.map((jt) => ({ label: jt.name, value: String(jt.id) })),
    [jobTypes],
  )
  const jobTypeNameById = React.useMemo(
    () => new Map(jobTypeOptions.map((o) => [o.value, o.label])),
    [jobTypeOptions],
  )

  const [active, setActive] = useQueryStates({
    job_type_id: { parse: (v) => v ?? null, serialize: (v) => v ?? "" },
    job_status: { parse: (v) => v ?? null, serialize: (v) => v ?? "" },
  })
  const hasActiveFilters = !!(active.job_type_id || active.job_status)

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <DataTableFilter
          column={undefined}
          title="Вид"
          type="select"
          filterKey="job_type_id"
          options={jobTypeOptions}
          formatter={(v) => jobTypeNameById.get(String(v)) ?? String(v)}
        />
        <DataTableFilter
          column={undefined}
          title="Статус"
          type="select"
          filterKey="job_status"
          options={STATUS_OPTIONS}
          formatter={(v) => JOB_STATUS_LABELS[v as JobStatus] ?? String(v)}
        />
        {hasActiveFilters && (
          <Button
            variant="secondary"
            className="w-full sm:w-fit sm:py-1"
            onClick={() => setActive({ job_type_id: null, job_status: null })}
          >
            Исчисти филтри
          </Button>
        )}
      </div>
    </div>
  )
}
