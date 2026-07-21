import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type { CreateJobDocumentBody } from "@/lib/api/modules/jobDocument"

export const useJobDocumentById = (id: number) => {
  return useQuery({
    queryKey: ["job-documents", id],
    queryFn: () => api.jobDocuments.getJobDocumentById(id),
    enabled: !!id,
  })
}

export const useCreateJobDocument = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ body, file }: { body: CreateJobDocumentBody; file: File }) =>
      api.jobDocuments.createJobDocument(body, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-documents"] })
    },
  })
}

export const useDeleteJobDocument = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api.jobDocuments.deleteJobDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-documents"] })
    },
  })
}
