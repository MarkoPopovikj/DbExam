import type { Id, Instant } from "@/lib/api/types/common"

export type UserRole = "ADMIN" | "STUDENT"

export interface Token {
  token: string
  expiresAt: Instant
}

export interface Tokens {
  access: Token
  refresh: Token
}

export interface SessionUser {
  id: Id
  role: UserRole
}

export interface AuthResponse {
  user: SessionUser
  tokens: Tokens
}

export interface LoginRequest {
  email: string
  password: string
}
