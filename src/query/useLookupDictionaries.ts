import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type {
  GetDictionariesParams,
  CreateDictionaryBody,
  UpdateDictionaryBody,
} from "@/lib/api/modules/lookupDictionary"

export const useLookupDictionaries = (params: GetDictionariesParams = {}) => {
  return useQuery({
    queryKey: ["lookup-dictionaries", params],
    queryFn: () => api.lookupDictionaries.getDictionaries(params),
  })
}

export const useCreateLookupDictionary = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateDictionaryBody) =>
      api.lookupDictionaries.createDictionary(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lookup-dictionaries"] })
    },
  })
}

export const useUpdateLookupDictionary = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateDictionaryBody }) =>
      api.lookupDictionaries.updateDictionary(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lookup-dictionaries"] })
    },
  })
}

export const useDeleteLookupDictionary = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api.lookupDictionaries.deleteDictionary(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lookup-dictionaries"] })
    },
  })
}
