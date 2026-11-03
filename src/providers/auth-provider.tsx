// The session, as in Eozs. The cookie holds the credential; whether it is still
// good is the API's to say. On load this asks /v1/users/me and adopts the answer.

import { useQueryClient } from "@tanstack/react-query"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import { api } from "@/lib/api"
import { sessionService } from "@/lib/api/services/sessionService"
import type { LoginRequest, SessionUser } from "@/lib/api/types/auth"

type AuthStatus = "loading" | "authenticated" | "anonymous"

type AuthContextValue = {
  status: AuthStatus
  user: SessionUser | null
  login: (body: LoginRequest) => Promise<SessionUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AuthStatus>("loading")
  const [user, setUser] = useState<SessionUser | null>(null)

  // Cookies exist only in the browser, so the check runs after the first render.
  useEffect(() => {
    if (!sessionService.hasSession()) {
      setStatus("anonymous")
      return
    }
    let cancelled = false
    api.auth
      .me()
      .then((me) => {
        if (cancelled) return
        setUser(me)
        setStatus("authenticated")
      })
      .catch(() => {
        // No sessionService.clear() here: a network failure is no proof the
        // token is bad. A refused refresh token is cleared by the client.
        if (!cancelled) setStatus("anonymous")
      })
    return () => {
      cancelled = true
    }
  }, [])

  // The client clears the session outside React when the API refuses a refresh.
  useEffect(
    () =>
      sessionService.onEnded(() => {
        setUser(null)
        setStatus("anonymous")
        queryClient.clear()
      }),
    [queryClient],
  )

  const login = useCallback(async (body: LoginRequest) => {
    const response = await api.auth.login(body)
    sessionService.write({
      accessToken: response.tokens.access.token,
      refreshToken: response.tokens.refresh.token,
      expiresAt: response.tokens.access.expiresAt,
    })
    setUser(response.user)
    setStatus("authenticated")
    return response.user
  }, [])

  // The API has no logout call. Dropping the tokens is the sign-out; onEnded
  // above resets the state and the cache.
  const logout = useCallback(() => sessionService.clear(), [])

  const value = useMemo(
    () => ({ status, user, login, logout }),
    [status, user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used inside AuthProvider")
  return context
}
