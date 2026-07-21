import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type {
  GetJobStepsParams,
  CreateJobStepBody,
  UpdateJobStepBody,
} from "@/lib/api/modules/jobStep"

export const useJobSteps = (params?: GetJobStepsParams) => {
  return useQuery({
    queryKey: ["job-steps", params],
    queryFn: () => api.jobSteps.getJobSteps(params),
  })
}

export const useJobStep = (id: number) => {
  return useQuery({
    queryKey: ["job-steps", id],
    queryFn: () => api.jobSteps.getJobStepById(id),
    enabled: !!id,
  })
}

export const useCreateJobStep = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateJobStepBody) => api.jobSteps.createJobStep(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["job-steps"] })
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
    },
  })
}

export const useUpdateJobStep = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateJobStepBody }) =>
      api.jobSteps.updateJobStep(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["job-steps"] })
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
    },
  })
}

export const useDeleteJobStep = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api.jobSteps.deleteJobStep(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-steps"] })
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
    },
  })
}
