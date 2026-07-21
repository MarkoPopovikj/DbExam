import ky from "../clients/ky"
import type { JobAttribute, AttributeDataType } from "../types/JobAttribute"

export type GetJobAttributesParams = {
  job_step_id?: number
}

export type CreateJobAttributeBody = {
  job_step_id: number
  lookup_dictionary_id?: number | null
  attribute_data_type: AttributeDataType
  name: string
  is_required?: boolean
  description?: string | null
  sort_order?: number
}

export type UpdateJobAttributeBody = {
  lookup_dictionary_id?: number | null
  attribute_data_type?: AttributeDataType
  name?: string
  is_required?: boolean
  description?: string | null
  sort_order?: number
}

export const getJobAttributes = async (params?: GetJobAttributesParams): Promise<JobAttribute[]> => {
  const searchParams = new URLSearchParams()
  if (params?.job_step_id !== undefined) searchParams.set("job_step_id", params.job_step_id.toString())

  const response = await ky
    .get(`v1/job-attributes?${searchParams.toString()}`)
    .json<{ data?: JobAttribute[], items?: JobAttribute[], jobAttributes?: JobAttribute[] } | JobAttribute[]>()

  if (Array.isArray(response)) return response
  return response.data || response.items || response.jobAttributes || []
}

export const getJobAttributeById = async (id: number): Promise<JobAttribute> => {
  return await ky.get(`v1/job-attributes/${id}`).json<JobAttribute>()
}

export const createJobAttribute = async (body: CreateJobAttributeBody): Promise<JobAttribute> => {
  return await ky.post("v1/job-attributes", { json: body }).json<JobAttribute>()
}

export const updateJobAttribute = async (id: number, body: UpdateJobAttributeBody): Promise<JobAttribute> => {
  return await ky.patch(`v1/job-attributes/${id}`, { json: body }).json<JobAttribute>()
}

export const deleteJobAttribute = async (id: number): Promise<void> => {
  await ky.delete(`v1/job-attributes/${id}`)
}
