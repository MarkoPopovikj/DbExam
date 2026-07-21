import ky from "../clients/ky"
import type { User } from "../types/Auth"
import type { CreateUserPayload, ResetPasswordPayload, UpdateUserPayload, PaginatedUsers } from "@/types/User"

export type UpdateUserBody = {
  first_name?: string
  last_name?: string
  email?: string
  avatar_url?: string
}

export type UserAvailableBody = {
  username?: string
  email?: string
}

export interface GetUsersParams {
  cursor?: string
  limit?: number
  username?: string
  email?: string
  sort_by?: string
}

export const getMe = async (): Promise<User | null> => {
  try {
    return await ky.get("v1/users/me").json<User>()
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return null
    }
    throw error
  }
}

export const getUsers = async (
  params: GetUsersParams = {}
): Promise<PaginatedUsers> => {
  const searchParams = new URLSearchParams()
  
  if (params.cursor) searchParams.append("cursor", params.cursor)
  if (params.limit) searchParams.append("limit", params.limit.toString())
  if (params.username) searchParams.append("username", params.username)
  if (params.email) searchParams.append("email", params.email)
  if (params.sort_by) searchParams.append("sort_by", params.sort_by)
  
  const queryString = searchParams.toString()
  const url = queryString ? `v1/users?${queryString}` : "v1/users"
  
  const response = await ky.get(url).json<any>()
  return {
    users: response.users || response,
    nextCursor: response.nextCursor,
    hasNextPage: response.hasNextPage ?? false,
  }
}

export const createUser = async (
  body: CreateUserPayload
): Promise<User> => {
  return await ky.post("v1/users", { json: body }).json<User>()
}

export const updateUser = async (
  userId: number,
  body: UpdateUserPayload | UpdateUserBody
): Promise<User> => {
  return await ky.patch(`v1/users/${userId}`, { json: body }).json<User>()
}

export const resetUserPassword = async (
  userId: number,
  body: ResetPasswordPayload
): Promise<User> => {
  return await ky.patch(`v1/users/${userId}/password`, { json: body }).json<User>()
}

export const deleteUser = async (userId: number): Promise<void> => {
  await ky.delete(`v1/users/${userId}`)
}

export const uploadAvatar = async (
  userId: number,
  file: File | null,
): Promise<User> => {
  const formData = new FormData()

  if (file) {
    formData.append("image", file)
  }

  return await ky
    .patch(`v1/users/avatar/${userId}`, { body: formData })
    .json<User>()
}

export const deleteMe = async (): Promise<void> => {
  await ky.delete("v1/users/me")
}

const getHttpErrorStatus = (error: unknown): number | undefined => {
  if (!error || typeof error !== "object") return undefined
  const record = error as Record<string, unknown>
  const response = record.response
  if (response instanceof Response) return response.status
  if (response && typeof response === "object" && "status" in response) {
    const s = (response as { status?: unknown }).status
    if (typeof s === "number") return s
  }
  return undefined
}

/** Same shape the UI uses for 409 = username/email already taken. */
const availabilityConflictError = () => {
  return Object.assign(new Error("Availability conflict"), {
    response: { status: 409 },
  })
}

/**
 * List-based check when GET /v1/users/available is broken (e.g. 400 invalid
 * JSON) or not implemented for POST. Matches username/email with exact
 * (case-insensitive) comparison on list results. Never sends passwords.
 */
const checkAvailableViaList = async (body: UserAvailableBody): Promise<void> => {
  if (body.username) {
    const { users } = await getUsers({ username: body.username, limit: 50 })
    const u = body.username
    if (
      users.some(
        (row) => row.username.toLowerCase() === u.toLowerCase(),
      )
    ) {
      throw availabilityConflictError()
    }
  }
  if (body.email) {
    const { users } = await getUsers({ email: body.email, limit: 50 })
    const e = body.email
    if (
      users.some(
        (row) => row.email.toLowerCase() === e.toLowerCase(),
      )
    ) {
      throw availabilityConflictError()
    }
  }
}

/**
 * Checks username and/or email availability. Tries GET /v1/users/available
 * (query string). The worker may return 400 (invalid json payload) for GET;
 * POST is not always routed (404). In those cases we fall back to GET /v1/users
 * with a filter, same idea as the profile form workaround.
 * Passwords are never part of this call.
 */
export const checkAvailable = async (body: UserAvailableBody): Promise<void> => {
  const searchParams = new URLSearchParams()
  if (body.username) searchParams.append("username", body.username)
  if (body.email) searchParams.append("email", body.email)
  const queryString = searchParams.toString()
  const url = queryString ? `v1/users/available?${queryString}` : "v1/users/available"

  try {
    await ky.get(url)
    return
  } catch (error: unknown) {
    const status = getHttpErrorStatus(error)
    if (status === 409) throw error
    if (status === 401 || status === 403) throw error
    if (status === 400 || status === 404) {
      await checkAvailableViaList(body)
      return
    }
    throw error
  }
}