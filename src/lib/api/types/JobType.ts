import { JobStep } from "./JobStep"
import { JobAttribute } from "./JobAttribute"

export interface JobType {
  id: number
  name: string
  description: string | null
  active: boolean
  icon: string
  typical_days: string
  created_on: string
  updated_on: string
}

export interface PaginatedJobTypes {
  data?: JobType[]
  jobTypes?: JobType[]
  items?: JobType[]
  nextCursor?: number | string
  hasNextPage: boolean
}

export interface JobStepWithAttributes extends JobStep {
  attributes: JobAttribute[]
}

export interface JobTypeWithDetails extends JobType {
  steps: JobStepWithAttributes[]
}
