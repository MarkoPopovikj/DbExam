import { api } from "@/lib/api"
import type {
  UpdateUserBody,
  UserAvailableBody
} from "@/lib/api/modules/user"
import { User } from "@/lib/api/types/Auth"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"


export const useUser = (options?: { enabled?: boolean }) => {
  return useQuery<User | null>({
    queryKey: ["user", "me"],
    queryFn: () => api.users.getMe(),
    enabled: options?.enabled !== false,
  })
}

export const useUpdateUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: UpdateUserBody) => api.users.updateUser(body),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["user", "me"], updatedUser)
    },
  })
}

export const useUploadAvatar = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, file }: { userId: number; file: File | null }) =>
      api.users.uploadAvatar(userId, file),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["user", "me"], updatedUser)
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })
}

export const useDeleteUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.users.deleteMe(),
    onSuccess: () => {
      queryClient.clear()
    },
  })
}

export const useCheckAvailability = () => {
  return useMutation({
    mutationFn: (body: UserAvailableBody) => api.users.checkAvailable(body),
  })
}