import ky from "../clients/ky"
import type { JobType, PaginatedJobTypes, JobTypeWithDetails } from "../types/JobType"

export type GetJobTypesParams = {
  cursor?: number | string
  limit?: number
  search?: string
}

export type CreateJobTypeBody = {
  name: string
  description?: string | null
  icon: string
  typical_days: string
}

export type UpdateJobTypeBody = Partial<CreateJobTypeBody>

export const getJobTypes = async (
  params?: GetJobTypesParams,
): Promise<PaginatedJobTypes> => {
  const searchParams = new URLSearchParams()
  if (params?.cursor !== undefined) searchParams.set("cursor", params.cursor.toString())
  if (params?.limit !== undefined) searchParams.set("limit", params.limit.toString())
  if (params?.search) searchParams.set("search", params.search)

  const response = await ky
    .get(`v1/job-types?${searchParams.toString()}`)
    .json<PaginatedJobTypes>()

  return response
}

export const getJobTypeById = async (id: number): Promise<JobTypeWithDetails> => {
  return await ky.get(`v1/job-types/${id}`).json<JobTypeWithDetails>()
}

export const createJobType = async (
  body: CreateJobTypeBody,
): Promise<JobType> => {
  return await ky.post("v1/job-types", { json: body }).json<JobType>()
}

export const updateJobType = async (
  id: number,
  body: UpdateJobTypeBody,
): Promise<JobType> => {
  return await ky.patch(`v1/job-types/${id}`, { json: body }).json<JobType>()
}

export const activateJobType = async (id: number): Promise<JobType> => {
  return await ky.patch(`v1/job-types/${id}/activate`).json<JobType>()
}

export const deleteJobType = async (id: number): Promise<void> => {
  await ky.delete(`v1/job-types/${id}`)
}
