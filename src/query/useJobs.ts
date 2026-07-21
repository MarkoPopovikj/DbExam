import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type { GetJobsParams, GetJobsByUserParams, CreateJobBody, UpdateJobBody } from "@/lib/api/modules/job"

export const useJobs = (params?: GetJobsParams, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ["jobs", params],
    queryFn: () => api.jobs.getJobs(params),
    enabled: options?.enabled ?? true,
  })
}

export const useJobsByUser = (
  userId: number | undefined,
  params?: GetJobsByUserParams,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ["jobs", "by-user", userId, params],
    queryFn: () => api.jobs.getJobsByUser(userId!, params),
    enabled: (options?.enabled ?? true) && userId !== undefined,
  })
}

export const useJobsInfinite = (params?: Omit<GetJobsParams, "cursor">) => {
  return useInfiniteQuery({
    queryKey: ["jobs-infinite", params],
    queryFn: ({ pageParam }) =>
      api.jobs.getJobs({ ...params, cursor: pageParam as number | undefined }),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasNextPage ? Number(lastPage.nextCursor) : undefined,
  })
}

export const useJobFilled = (id: number) => {
  return useQuery({
    queryKey: ["jobs", id, "filled"],
    queryFn: () => api.jobs.getJobByIdFilled(id),
    enabled: !!id,
  })
}

export const useJobAllAttributes = (id: number) => {
  return useQuery({
    queryKey: ["jobs", id, "all-attributes"],
    queryFn: () => api.jobs.getJobByIdAllAttributes(id),
    enabled: !!id,
  })
}

export const useCreateJob = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateJobBody) => api.jobs.createJob(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] })
    },
  })
}

export const useUpdateJob = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateJobBody }) =>
      api.jobs.updateJob(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] })
      queryClient.invalidateQueries({ queryKey: ["jobs", id] })
    },
  })
}

export const useDeleteJob = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => api.jobs.deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] })
    },
  })
}
