import ky from "../clients/ky"
import TokenService from "../services/tokenService"
import { useUserStore } from "../../stores"
import type { AccessToken, RefreshToken } from "../types/Token"

export type LoginBody = {
  email: string
  password: string
}

export type AuthResponse = {
  user: any
  tokens: { access: AccessToken; refresh: RefreshToken }
}

export const login = async (body: LoginBody): Promise<AuthResponse> => {
  const res = await ky
    .post("v1/auth/admin/login", { json: body })
    .json<AuthResponse>()

  await TokenService.storeTokens(res.tokens)

  const { setUser, setAuthenticated } = useUserStore.getState()
  setUser(res.user)
  setAuthenticated(true)

  return res
}

export const logout = async (): Promise<void> => {
  await TokenService.clearTokens()

  const store = useUserStore.getState()

  if (typeof (store as any).logout === "function") {
    ;(store as any).logout()
  } else {
    store.setUser?.(null)
    store.setAuthenticated?.(false)
  }

  if (typeof window !== "undefined") {
    window.location.href = "/"
  }
}

export const refreshTokens = async (): Promise<{
  tokens?: { access: AccessToken; refresh: RefreshToken }
}> => {
  const refreshToken = await TokenService.getRefreshToken()

  if (!refreshToken?.token) {
    throw new Error("No refresh token available.")
  }

  const tokens = await ky
    .post("v1/auth/refresh-tokens", {
      json: { refresh_token: refreshToken.token },
    })
    .json<{ access: AccessToken; refresh: RefreshToken }>()

  await TokenService.storeTokens(tokens)

  return { tokens }
}
