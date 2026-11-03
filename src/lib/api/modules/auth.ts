import http from "@/lib/api/clients/ky"
import type { AuthResponse, LoginRequest, SessionUser } from "@/lib/api/types/auth"

export function login(body: LoginRequest): Promise<AuthResponse> {
  return http.post("v1/auth/login", { json: body }).json<AuthResponse>()
}

export function me(): Promise<SessionUser> {
  return http.get("v1/users/me").json<SessionUser>()
}
