import type { Role } from '@/lib/api/types/Auth'

export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  is_active: boolean
  role: Role
  avatar_url: string
  created_on: Date
}

export interface PaginatedUsers {
  users: User[]
  nextCursor?: string
  hasNextPage: boolean
}

export interface CreateUserPayload {
  username: string
  email: string
  password: string
  first_name: string
  last_name: string
  role: Role
  is_active?: boolean
}

export interface UpdateUserPayload {
  email?: string
  first_name?: string
  last_name?: string
  is_active?: boolean
  role?: Role
  username?: string
}

export interface ResetPasswordPayload {
  password: string
}
