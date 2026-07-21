import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type { GetJobValuesParams, CreateJobValueBody, UpdateJobValueBody } from "@/lib/api/modules/jobValue"

export const useJobValues = (params?: GetJobValuesParams) => {
  return useQuery({
    queryKey: ["job-values", params],
    queryFn: () => api.jobValues.getJobValues(params),
    enabled: !!(params?.job_id || params?.job_attribute_id),
  })
}

export const useJobValueById = (id: number) => {
  return useQuery({
    queryKey: ["job-values", id],
    queryFn: () => api.jobValues.getJobValueById(id),
    enabled: !!id,
  })
}

export const useCreateJobValue = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateJobValueBody) => api.jobValues.createJobValue(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["job-values"] })
      queryClient.invalidateQueries({ queryKey: ["jobs", data.job_id] })
    },
  })
}

export const useUpdateJobValue = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateJobValueBody }) =>
      api.jobValues.updateJobValue(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["job-values"] })
      queryClient.invalidateQueries({ queryKey: ["jobs", data.job_id] })
    },
  })
}

export const useDeleteJobValue = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api.jobValues.deleteJobValue(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-values"] })
      queryClient.invalidateQueries({ queryKey: ["jobs"] })
    },
  })
}
