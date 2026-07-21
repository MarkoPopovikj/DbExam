import type { User } from "@/lib/api/types/Auth"
import type { Tokens } from "@/lib/api/types/Token"
import { isJWTExpired } from "@/lib/utils/jwt"
import { create } from "zustand"
import { persist } from "zustand/middleware"

interface UserState {
  user: User | null
  tokens: Tokens | null
  error: string | null

  isAuthenticated: boolean

  setUser: (user: User | null) => void
  setTokens: (tokens: Tokens | null) => void
  setError: (error: string | null) => void
  setAuthenticated: (authenticated: boolean) => void

  login: (user: User, tokens: Tokens) => void
  logout: () => void

  updateUser: (updates: Partial<User>) => void

  isTokenExpired: () => boolean
  refreshTokens: (newTokens: Tokens) => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      error: null,
      isAuthenticated: false,

      setUser: (user) => set({ user, error: null }),
      setTokens: (tokens) => set({ tokens }),
      setError: (error) => set({ error }),
      setAuthenticated: (authenticated) =>
        set({ isAuthenticated: authenticated }),

      login: (user, tokens) =>
        set({
          user,
          tokens,
          isAuthenticated: true,
          error: null,
        }),

      logout: () =>
        set({
          user: null,
          tokens: null,
          isAuthenticated: false,
          error: null,
        }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      isTokenExpired: () => {
        const { tokens } = get()
        const access = tokens?.access?.token
        if (!access) return true
        return isJWTExpired(access)
      },

      refreshTokens: (newTokens) => set({ tokens: newTokens }),
    }),
    {
      name: "user-store",
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)

// selectors
export const useUser = () => useUserStore((state) => state.user)
export const useTokens = () => useUserStore((state) => state.tokens)
export const useUserError = () => useUserStore((state) => state.error)
export const useIsAuthenticated = () =>
  useUserStore((state) => state.isAuthenticated)
export const useIsLoading = () =>
  useUserStore((state) => state.user === null && state.error === null)
export const useIsTokenExpired = () =>
  useUserStore((state) => state.isTokenExpired())
