import ky from "../clients/ky"
import type { JobValue } from "../types/JobValue"

export type GetJobValuesParams = {
  job_id?: number
  job_attribute_id?: number
}

// Scalar value fields — these live inside the multipart `data` JSON string.
// (No file_value_id on write: the backend derives it from the uploaded `file`.)
export type JobValueData = {
  value_string?: string | null
  value_boolean?: boolean | null
  value_numeric?: number | null
  lookup_value_id?: number | null
}

export type CreateJobValueBody = JobValueData & {
  job_id: number
  job_attribute_id: number
  // FILE attributes only: the actual file, sent as the multipart `file` field.
  file?: File | null
}

export type UpdateJobValueBody = JobValueData & {
  file?: File | null
}

export const getJobValues = async (params?: GetJobValuesParams): Promise<JobValue[]> => {
  const searchParams = new URLSearchParams()
  if (params?.job_id !== undefined) searchParams.set("job_id", params.job_id.toString())
  if (params?.job_attribute_id !== undefined)
    searchParams.set("job_attribute_id", params.job_attribute_id.toString())

  const response = await ky
    .get(`v1/job-values?${searchParams.toString()}`)
    .json<{ data?: JobValue[]; items?: JobValue[] } | JobValue[]>()

  if (Array.isArray(response)) return response
  return response.data || response.items || []
}

export const getJobValueById = async (id: number): Promise<JobValue> => {
  return await ky.get(`v1/job-values/${id}`).json<JobValue>()
}

// POST/PATCH job-values are multipart/form-data, NOT JSON: a `data` JSON-string
// field plus an optional `file` field. Sending a JSON body makes the backend
// silently no-op on update (empty patch → unchanged row) and 400 on create.
// See docs/job-value-routes-input.md.
export const createJobValue = async (body: CreateJobValueBody): Promise<JobValue> => {
  const { file, ...data } = body
  const formData = new FormData()
  formData.append("data", JSON.stringify(data))
  if (file) formData.append("file", file)
  return await ky.post("v1/job-values", { body: formData }).json<JobValue>()
}

export const updateJobValue = async (id: number, body: UpdateJobValueBody): Promise<JobValue> => {
  const { file, ...data } = body
  const formData = new FormData()
  formData.append("data", JSON.stringify(data))
  if (file) formData.append("file", file)
  return await ky.patch(`v1/job-values/${id}`, { body: formData }).json<JobValue>()
}

export const deleteJobValue = async (id: number): Promise<void> => {
  await ky.delete(`v1/job-values/${id}`)
}
