import { getRoleFromJWT, getUserIdFromJWT, isJWTExpired } from "../../utils/jwt"
import type { AccessToken, RefreshToken } from "../types/Token"

interface CacheEntry<T> {
  data: T
  timestamp: number
}

class TokenService {
  private static userIdCache: CacheEntry<string | null> | null = null
  private static tokenCache: CacheEntry<{
    access: AccessToken | null
    refresh: RefreshToken | null
  }> | null = null

  private static CACHE_DURATION = 30000
  private static USER_ID_CACHE_DURATION = 60000
  private static tokenFetchPromise: Promise<{
    access: AccessToken | null
    refresh: RefreshToken | null
  }> | null = null

  static async storeTokens(tokens: {
    access: AccessToken
    refresh: RefreshToken
  }) {
    if (tokens.access && tokens.refresh) {
      try {
        const response = await fetch("/api/auth/tokens", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(tokens),
        })

        if (!response.ok) {
          throw new Error("Failed to store tokens")
        }

        TokenService.tokenCache = {
          data: {
            access: tokens.access,
            refresh: tokens.refresh,
          },
          timestamp: Date.now(),
        }
        TokenService.userIdCache = null
        TokenService.tokenFetchPromise = null
        TokenService.storeRoleAndUserIdInSession(tokens.access.token)
      } catch (error) {
        throw error
      }
    }
  }

  private static async fetchTokensFromAPI(): Promise<{
    access: AccessToken | null
    refresh: RefreshToken | null
  }> {
    if (TokenService.tokenFetchPromise) {
      return TokenService.tokenFetchPromise
    }

    TokenService.tokenFetchPromise = (async () => {
      try {
        const response = await fetch("/api/auth/tokens")
        if (!response.ok) {
          return { access: null, refresh: null }
        }

        const { access, refresh } = await response.json()

        TokenService.tokenCache = {
          data: { access, refresh },
          timestamp: Date.now(),
        }

        return { access, refresh }
      } catch (error) {
        return { access: null, refresh: null }
      } finally {
        TokenService.tokenFetchPromise = null
      }
    })()

    return TokenService.tokenFetchPromise
  }

  static async getAccessToken(): Promise<AccessToken | null> {
    try {
      const now = Date.now()

      if (
        TokenService.tokenCache &&
        now - TokenService.tokenCache.timestamp < TokenService.CACHE_DURATION
      ) {
        return TokenService.tokenCache.data.access
      }

      const { access } = await TokenService.fetchTokensFromAPI()
      return access
    } catch (error) {
      return null
    }
  }

  static async getRefreshToken(): Promise<RefreshToken | null> {
    try {
      const now = Date.now()

      if (
        TokenService.tokenCache &&
        now - TokenService.tokenCache.timestamp < TokenService.CACHE_DURATION
      ) {
        return TokenService.tokenCache.data.refresh
      }

      const { refresh } = await TokenService.fetchTokensFromAPI()
      return refresh
    } catch (error) {
      return null
    }
  }

  static async clearTokens() {
    try {
      const response = await fetch("/api/auth/tokens", {
        method: "DELETE",
      })

      if (!response.ok) {
      }
      TokenService.tokenCache = null
      TokenService.userIdCache = null
      TokenService.tokenFetchPromise = null

      if (typeof window !== "undefined") {
        try {
          const userStoreData = localStorage.getItem("user-store")
          if (userStoreData) {
            const parsed = JSON.parse(userStoreData)
            if (parsed?.state?.tokens) {
              parsed.state.tokens = { access: null, refresh: null }
              localStorage.setItem("user-store", JSON.stringify(parsed))
            }
          }

          sessionStorage.removeItem("user-role")
          sessionStorage.removeItem("user-id")
        } catch (storageError) {}
      }
    } catch (error) {
      TokenService.tokenCache = null
      TokenService.userIdCache = null
      TokenService.tokenFetchPromise = null
      if (typeof window !== "undefined") {
        try {
          const userStoreData = localStorage.getItem("user-store")
          if (userStoreData) {
            const parsed = JSON.parse(userStoreData)
            if (parsed?.state?.tokens) {
              parsed.state.tokens = { access: null, refresh: null }
              localStorage.setItem("user-store", JSON.stringify(parsed))
            }
          }

          sessionStorage.removeItem("user-role")
          sessionStorage.removeItem("user-id")
        } catch (storageError) {}
      }
    }
  }

  static async verifyRefreshToken(): Promise<boolean> {
    try {
      const refresh = await TokenService.getRefreshToken()

      if (!refresh?.token) {
        return false
      }

      const isValid = !isJWTExpired(refresh.token)
      return isValid
    } catch (error) {
      return false
    }
  }

  static async verifyAccessToken(): Promise<boolean> {
    try {
      const access = await TokenService.getAccessToken()

      if (!access?.token) {
        return false
      }

      return !isJWTExpired(access.token)
    } catch (error) {
      return false
    }
  }

  static async getUserId(): Promise<string | null> {
    try {
      const now = Date.now()

      if (
        TokenService.userIdCache &&
        now - TokenService.userIdCache.timestamp <
          TokenService.USER_ID_CACHE_DURATION
      ) {
        return TokenService.userIdCache.data
      }

      let accessToken = null
      if (
        TokenService.tokenCache &&
        now - TokenService.tokenCache.timestamp < TokenService.CACHE_DURATION
      ) {
        accessToken = TokenService.tokenCache.data.access
      } else {
        try {
          accessToken = await TokenService.getAccessToken()
        } catch (tokenError) {
          return TokenService.getUserIdFromFallback()
        }
      }

      if (!accessToken?.token) {
        const fallbackUserId = TokenService.getUserIdFromFallback()
        TokenService.userIdCache = { data: fallbackUserId, timestamp: now }
        return fallbackUserId
      }
      const userId = getUserIdFromJWT(accessToken.token)
      TokenService.userIdCache = { data: userId, timestamp: now }
      return userId
    } catch (error) {
      const fallbackUserId = TokenService.getUserIdFromFallback()
      TokenService.userIdCache = { data: fallbackUserId, timestamp: Date.now() }
      return fallbackUserId
    }
  }

  private static getUserIdFromFallback(): string | null {
    try {
      if (typeof window !== "undefined") {
        const userStoreData = localStorage.getItem("user-store")
        if (userStoreData) {
          const parsed = JSON.parse(userStoreData)
          if (parsed?.state?.user?.id) {
            return parsed.state.user.id
          }
        }

        const tokensData = localStorage.getItem("user-store")
        if (tokensData) {
          const parsed = JSON.parse(tokensData)
          if (parsed?.state?.tokens?.access?.token) {
            const userId = getUserIdFromJWT(parsed.state.tokens.access.token)
            if (userId) {
              return userId
            }
          }
        }
      }

      if (typeof window !== "undefined") {
        const sessionUserId = sessionStorage.getItem("user-id")
        if (sessionUserId) {
          return sessionUserId
        }
      }

      return null
    } catch (error) {
      return null
    }
  }

  static updateTokenCache(tokens: {
    access: AccessToken
    refresh: RefreshToken
  }) {
    TokenService.tokenCache = {
      data: {
        access: tokens.access,
        refresh: tokens.refresh,
      },
      timestamp: Date.now(),
    }
    TokenService.userIdCache = null
    TokenService.tokenFetchPromise = null
    TokenService.storeRoleAndUserIdInSession(tokens.access.token)
  }

  private static storeRoleAndUserIdInSession(accessToken: string) {
    try {
      if (typeof window !== "undefined" && accessToken) {
        const role = getRoleFromJWT(accessToken)
        const userId = getUserIdFromJWT(accessToken)

        if (role) {
          sessionStorage.setItem("user-role", role)
        }
        if (userId) {
          sessionStorage.setItem("user-id", userId)
        }
      }
    } catch (error) {}
  }
}

export default TokenService
