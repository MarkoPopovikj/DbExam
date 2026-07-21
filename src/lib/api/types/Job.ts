import type { JobAttribute } from "./JobAttribute"

export type JobStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'

export interface Job {
  id: number
  user_id: number
  job_type_id: number
  job_status: JobStatus
  created_on: string
  updated_on: string
}

export interface JobAttributeFilledValue {
  id: number
  value_string: string | null
  value_numeric: number | null
  value_boolean: boolean | null
  lookup_value_id: number | null
  lookup_value_name: string | null
  file_value_id: number | null
  file_url: string | null
  document_type: string | null
}

export interface JobAttributeWithValue extends JobAttribute {
  filled_value: JobAttributeFilledValue | null
}

export interface JobEvent {
  id: number
  job_id: number
  event_type: JobStatus
  label: string | null
  created_by_user_id: number | null
  created_on: string
}

export interface DetailedJob extends Job {
  job_type_name: string
  attributes: JobAttributeWithValue[]
  // Present on GET /:id/all-attributes; omitted by GET /:id/filled.
  job_events?: JobEvent[]
}

// List rows embed a trimmed job type + user (see docs/job-list-routes.md).
// name / first_name / last_name are null only when the referenced job type or
// user no longer exists; job_type_id / user_id are always present.
export interface JobListItem extends Job {
  job_type: { name: string | null }
  user: { first_name: string | null; last_name: string | null }
}

export interface PaginatedJobs {
  jobs: JobListItem[]
  hasNextPage: boolean
  nextCursor?: string
}

// GET /v1/jobs/by-user/:userId additionally returns per-status totals across
// ALL of that user's jobs (not just the current page).
export interface JobsByUserResponse extends PaginatedJobs {
  status_counts: Record<JobStatus, number>
}
