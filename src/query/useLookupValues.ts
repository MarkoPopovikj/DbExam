import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type {
  CreateValueBody,
  UpdateValueBody,
} from "@/lib/api/modules/lookupValue"

export const useLookupValues = (dictionaryId: number) => {
  return useQuery({
    queryKey: ["lookup-values", dictionaryId],
    queryFn: () => api.lookupValues.getValuesByDictionary(dictionaryId),
    enabled: !!dictionaryId, // Only fetch if we have an ID
  })
}

export const useCreateLookupValue = (dictionaryId: number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateValueBody) => api.lookupValues.createValue(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["lookup-values", dictionaryId],
      })
    },
  })
}

export const useUpdateLookupValue = (dictionaryId: number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateValueBody }) =>
      api.lookupValues.updateValue(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["lookup-values", dictionaryId],
      })
    },
  })
}

export const useDeleteLookupValue = (dictionaryId: number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api.lookupValues.deleteValue(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["lookup-values", dictionaryId],
      })
    },
  })
}
