import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type {
  GetJobAttributesParams,
  CreateJobAttributeBody,
  UpdateJobAttributeBody,
} from "@/lib/api/modules/jobAttribute"

export const useJobAttributes = (params?: GetJobAttributesParams) => {
  return useQuery({
    queryKey: ["job-attributes", params],
    queryFn: () => api.jobAttributes.getJobAttributes(params),
  })
}

export const useJobAttribute = (id: number) => {
  return useQuery({
    queryKey: ["job-attributes", id],
    queryFn: () => api.jobAttributes.getJobAttributeById(id),
    enabled: !!id,
  })
}

export const useCreateJobAttribute = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateJobAttributeBody) => api.jobAttributes.createJobAttribute(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-attributes"] })
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
    },
  })
}

export const useUpdateJobAttribute = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateJobAttributeBody }) =>
      api.jobAttributes.updateJobAttribute(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-attributes"] })
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
    },
  })
}

export const useDeleteJobAttribute = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api.jobAttributes.deleteJobAttribute(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-attributes"] })
      queryClient.invalidateQueries({ queryKey: ["job-types"] })
    },
  })
}
