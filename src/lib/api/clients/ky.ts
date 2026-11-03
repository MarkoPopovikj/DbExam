// The one configured HTTP client for DbExamAPI, as in Eozs. The base URL, the
// Bearer header, the token refresh and the error message all live here, so every
// module in ./modules inherits them.

import ky, { isHTTPError } from "ky"

import { sessionService } from "@/lib/api/services/sessionService"
import type { Tokens } from "@/lib/api/types/auth"

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080"
)
  .trim()
  .replace(/\/+$/, "")

const REQUEST_TIMEOUT_MS = 25_000

// Login, register and refresh mint tokens. A 401 there is a wrong password or a
// dead refresh token, so it must never start a refresh.
function isAuthPath(url: string): boolean {
  return url.includes("/v1/auth/")
}

// A client without hooks for the refresh call itself, so a refresh never
// re-enters the hooks below.
const refreshHttp = ky.create({
  prefix: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { Accept: "application/json" },
})

// Many requests can hit an expired token at once. They all wait on the same
// refresh instead of each spending the refresh token.
let refreshInFlight: Promise<string | null> | null = null

/** Resolves with a fresh access token, or null when the session is over. */
function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight
  const refreshToken = sessionService.readRefreshToken()
  if (!refreshToken) return Promise.resolve(null)

  refreshInFlight = refreshHttp
    .post("v1/auth/refresh-tokens", { json: { refreshToken } })
    .json<Tokens>()
    .then((tokens) => {
      sessionService.write({
        accessToken: tokens.access.token,
        refreshToken: tokens.refresh.token,
        expiresAt: tokens.access.expiresAt,
      })
      return tokens.access.token
    })
    .catch((error: unknown) => {
      // The API refused the refresh token: the session is over. A network error
      // proves nothing about the token, so it stays and the caller sees the error.
      if (isHTTPError(error) && [400, 401, 403].includes(error.response.status)) {
        sessionService.clear()
        return null
      }
      throw error
    })
    .finally(() => {
      refreshInFlight = null
    })
  return refreshInFlight
}

function extractMessage(data: unknown): string | undefined {
  if (typeof data === "object" && data !== null && "message" in data) {
    const message = (data as { message: unknown }).message
    if (typeof message === "string" && message) return message
  }
  return undefined
}

const http = ky.create({
  prefix: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { Accept: "application/json" },
  hooks: {
    beforeRequest: [
      async ({ request }) => {
        if (isAuthPath(request.url)) return
        let accessToken = sessionService.readAccessToken()
        // The access cookie expired but a refresh token remains: refresh first,
        // so the request carries a live token.
        if (!accessToken && sessionService.readRefreshToken()) {
          accessToken = await refreshAccessToken()
        }
        if (accessToken) {
          request.headers.set("Authorization", `Bearer ${accessToken}`)
        }
      },
    ],
    afterResponse: [
      async ({ request, response, retryCount }) => {
        // A 401 despite a live cookie means the API rejected the token early. It
        // sets X-Auth-Refresh: true. Refresh and retry once, as the guide says.
        if (
          response.status !== 401 ||
          retryCount !== 0 ||
          isAuthPath(request.url) ||
          response.headers.get("X-Auth-Refresh") !== "true"
        ) {
          return
        }
        const accessToken = await refreshAccessToken().catch(() => null)
        if (!accessToken) {
          sessionService.clear()
          return
        }
        const headers = new Headers(request.headers)
        headers.set("Authorization", `Bearer ${accessToken}`)
        return ky.retry({
          request: new Request(request, { headers }),
          code: "TOKEN_REFRESHED",
        })
      },
    ],
    beforeError: [
      ({ error }) => {
        // The API's ErrorResponse.message is written for people, so it becomes
        // the error's message and screens can show it as is.
        if (isHTTPError(error)) {
          error.message = extractMessage(error.data) ?? error.response.statusText
        }
        return error
      },
    ],
  },
})

export default http
