import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type {
  GetJobTypesParams,
  CreateJobTypeBody,
  UpdateJobTypeBody,
} from "@/lib/api/modules/jobType"

export const useJobTypes = (params?: GetJobTypesParams) => {
  return useQuery({
    queryKey: ["job-types", params],
    queryFn: () => api.jobTypes.getJobTypes(params),
  })
}

export const useJobType = (id: number) => {
  return useQuery({
    queryKey: ["job-types", id],
    queryFn: () => api.jobTypes.getJobTypeById(id),
    enabled: !!id,
  })
}

export const useCreateJobType = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateJobTypeBody) => api.jobTypes.createJobType(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
    },
  })
}

export const useUpdateJobType = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateJobTypeBody }) =>
      api.jobTypes.updateJobType(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
    },
  })
}

export const useActivateJobType = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api.jobTypes.activateJobType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
    },
  })
}

export const useDeleteJobType = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api.jobTypes.deleteJobType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
    },
  })
}
