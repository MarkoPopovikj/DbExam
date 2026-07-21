import ky from "../clients/ky"
import type { JobStep } from "../types/JobStep"

export type GetJobStepsParams = {
  job_type_id?: number
}

export type CreateJobStepBody = {
  job_type_id: number
  step_name: string
  sort_order?: number
}

export type UpdateJobStepBody = {
  step_name?: string
  sort_order?: number
}

export const getJobSteps = async (params?: GetJobStepsParams): Promise<JobStep[]> => {
  const searchParams = new URLSearchParams()
  if (params?.job_type_id !== undefined) searchParams.set("job_type_id", params.job_type_id.toString())

  const response = await ky
    .get(`v1/job-steps?${searchParams.toString()}`)
    .json<{ data?: JobStep[], items?: JobStep[], jobSteps?: JobStep[] } | JobStep[]>()

  if (Array.isArray(response)) return response
  return response.data || response.items || response.jobSteps || []
}

export const getJobStepById = async (id: number): Promise<JobStep> => {
  return await ky.get(`v1/job-steps/${id}`).json<JobStep>()
}

export const createJobStep = async (body: CreateJobStepBody): Promise<JobStep> => {
  return await ky.post("v1/job-steps", { json: body }).json<JobStep>()
}

export const updateJobStep = async (id: number, body: UpdateJobStepBody): Promise<JobStep> => {
  return await ky.patch(`v1/job-steps/${id}`, { json: body }).json<JobStep>()
}

export const deleteJobStep = async (id: number): Promise<void> => {
  await ky.delete(`v1/job-steps/${id}`)
}
