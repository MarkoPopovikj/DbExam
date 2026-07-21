import kyInstance from "ky"
import { getLocalizedText, toast } from "@/lib/toast"
import { api } from "../index"
import TokenService from "../services/tokenService"
import type { AccessToken, RefreshToken } from "../types/Token"

const HTTP_STATUS_UNAUTHORIZED = 401
const HTTP_STATUS_FORBIDDEN = 403
const EXCLUDED_ROUTES = ["/register", "/login"]

let refreshingTokenPromise: Promise<{
  tokens?: {
    access: AccessToken
    refresh: RefreshToken
  }
}> | null = null

let isRefreshingTokens = false
const refreshStateListeners = new Set<() => void>()
const recentServerErrorToasts = new Map<string, number>()
const SERVER_ERROR_TOAST_COOLDOWN_MS = 5000

export const getIsRefreshingTokens = () => isRefreshingTokens

export const addRefreshStateListener = (listener: () => void) => {
  refreshStateListeners.add(listener)
  return () => refreshStateListeners.delete(listener)
}

const setRefreshingState = (refreshing: boolean) => {
  isRefreshingTokens = refreshing
  refreshStateListeners.forEach((listener) => listener())
}

const shouldShowServerErrorToast = (requestUrl: string, status: number): boolean => {
  const key = `${status}:${requestUrl}`
  const now = Date.now()
  const previous = recentServerErrorToasts.get(key)

  if (previous && now - previous < SERVER_ERROR_TOAST_COOLDOWN_MS) {
    return false
  }

  recentServerErrorToasts.set(key, now)

  if (recentServerErrorToasts.size > 120) {
    const cutoff = now - SERVER_ERROR_TOAST_COOLDOWN_MS
    for (const [toastKey, createdAt] of recentServerErrorToasts.entries()) {
      if (createdAt < cutoff) {
        recentServerErrorToasts.delete(toastKey)
      }
    }
  }

  return true
}

const isExcludedRoute = (url: string): boolean =>
  EXCLUDED_ROUTES.some((route) => url.includes(route))

const attemptTokenRefresh = async () => {
  if (!refreshingTokenPromise) {
    setRefreshingState(true)
    refreshingTokenPromise = (async () => {
      try {
        const response = await api.auth.refreshTokens()
        if (!response.tokens) {
          throw new Error("Failed to refresh tokens or tokens are missing")
        }
        return response
      } catch (error) {
        throw error
      } finally {
        refreshingTokenPromise = null
        setRefreshingState(false)
      }
    })()
  }
  return refreshingTokenPromise
}

export default kyInstance.create({
  prefixUrl: "https://db-exam-api.popovicmarko1343.workers.dev",
  timeout: 25000,
  hooks: {
    beforeRequest: [
      async (request) => {
        const accessToken = await TokenService.getAccessToken()
        if (accessToken?.token) {
          request.headers.set("Authorization", `Bearer ${accessToken.token}`)
        }
      },
    ],
    afterResponse: [
      async (request, options, response) => {
        const isUnauthorized =
          response.status === HTTP_STATUS_UNAUTHORIZED &&
          !isExcludedRoute(request.url) &&
          response.headers.get("X-Auth-Refresh") === "true"

        if (isUnauthorized) {
          try {
            const result = await attemptTokenRefresh()
            if (result?.tokens) {
              TokenService.updateTokenCache(result.tokens)

              const retryResponse = await kyInstance(request, {
                ...options,
                headers: {
                  ...options.headers,
                  Authorization: `Bearer ${result.tokens.access.token}`,
                },
              })
              return retryResponse
            }
          } catch (refreshError) {
            let shouldLogout = false

            if (refreshError instanceof Error && "status" in refreshError) {
              const statusCode = (refreshError as any).status
              shouldLogout = statusCode === 401 || statusCode === 403
            }

            if (shouldLogout) {
              await TokenService.clearTokens()
              toast.error(getLocalizedText("sessionExpired"), {
                richColors: true,
              })
              window.location.href = "/auth/login"
            }

            throw new Error(
              refreshError instanceof Error
                ? refreshError.message
                : "An unknown error occurred",
            )
          }

          return response
        }

        const isForbidden = response.status === HTTP_STATUS_FORBIDDEN

        if (isForbidden) {
          toast.error(getLocalizedText("forbiddenAction"), {
            richColors: true,
          })
        }

        if (response.status >= 500 && shouldShowServerErrorToast(request.url, response.status)) {
          await toast.apiError(
            { response, status: response.status },
            getLocalizedText("genericServer"),
            {
              richColors: true,
            },
          )
        }

        return response
      },
    ],
  },
})
