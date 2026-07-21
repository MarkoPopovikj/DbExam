import ky from "../clients/ky"
import type { Job, JobStatus, DetailedJob, PaginatedJobs, JobsByUserResponse } from "../types/Job"

export type GetJobsParams = {
  limit?: number
  cursor?: number
  user_id?: number
  job_type_id?: number
  job_status?: JobStatus
}

// by-user takes the same filters as the global list, except user_id (it's in the path)
export type GetJobsByUserParams = Omit<GetJobsParams, "user_id">

// create uses multipart FormData because FILE attributes include actual file uploads
export type IncomingJobValue = {
  job_attribute_id: number
  value_string?: string | null
  value_boolean?: boolean | null
  value_numeric?: number | null
  lookup_value_id?: number | null
  // file is passed separately in FormData keyed by job_attribute_id
}

export type CreateJobBody = {
  job_type_id: number
  values: IncomingJobValue[]
  // map of job_attribute_id -> File for FILE-type attributes
  files?: Record<number, File>
}

export type UpdateJobBody = {
  job_status: JobStatus
}

export const getJobs = async (params?: GetJobsParams): Promise<PaginatedJobs> => {
  const searchParams = new URLSearchParams()
  if (params?.limit !== undefined) searchParams.set("limit", params.limit.toString())
  if (params?.cursor !== undefined) searchParams.set("cursor", params.cursor.toString())
  if (params?.user_id !== undefined) searchParams.set("user_id", params.user_id.toString())
  if (params?.job_type_id !== undefined) searchParams.set("job_type_id", params.job_type_id.toString())
  if (params?.job_status !== undefined) searchParams.set("job_status", params.job_status)

  return await ky.get(`v1/jobs?${searchParams.toString()}`).json<PaginatedJobs>()
}

// Jobs for a single user, plus status_counts. Caller must be ADMIN or that user.
export const getJobsByUser = async (
  userId: number,
  params?: GetJobsByUserParams,
): Promise<JobsByUserResponse> => {
  const searchParams = new URLSearchParams()
  if (params?.limit !== undefined) searchParams.set("limit", params.limit.toString())
  if (params?.cursor !== undefined) searchParams.set("cursor", params.cursor.toString())
  if (params?.job_type_id !== undefined) searchParams.set("job_type_id", params.job_type_id.toString())
  if (params?.job_status !== undefined) searchParams.set("job_status", params.job_status)

  const qs = searchParams.toString()
  return await ky.get(`v1/jobs/by-user/${userId}${qs ? `?${qs}` : ""}`).json<JobsByUserResponse>()
}

export const getJobById = async (id: number): Promise<Job> => {
  return await ky.get(`v1/jobs/${id}`).json<Job>()
}

// Returns only attributes that have a filled value
export const getJobByIdFilled = async (id: number): Promise<DetailedJob> => {
  return await ky.get(`v1/jobs/${id}/filled`).json<DetailedJob>()
}

// Returns all job type attributes, with filled_value = null for unfilled ones
export const getJobByIdAllAttributes = async (id: number): Promise<DetailedJob> => {
  return await ky.get(`v1/jobs/${id}/all-attributes`).json<DetailedJob>()
}

// Multipart FormData: job_type_id, values (JSON string), and optional files keyed by attribute id
export const createJob = async (body: CreateJobBody): Promise<Job> => {
  const formData = new FormData()
  formData.append("job_type_id", body.job_type_id.toString())
  formData.append("values", JSON.stringify(body.values))

  if (body.files) {
    for (const [attributeId, file] of Object.entries(body.files)) {
      formData.append(`file_${attributeId}`, file)
    }
  }

  return await ky.post("v1/jobs", { body: formData }).json<Job>()
}

export const updateJob = async (id: number, body: UpdateJobBody): Promise<Job> => {
  return await ky.patch(`v1/jobs/${id}`, { json: body }).json<Job>()
}

export const deleteJob = async (id: number): Promise<void> => {
  await ky.delete(`v1/jobs/${id}`)
}
