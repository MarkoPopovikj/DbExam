import { useUserStore } from "@/lib/stores"
import { useRouter } from "next/navigation"
import { useCallback, useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"

export const useAuth = () => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { user, isAuthenticated, logout } = useUserStore()

  const checkAuth = useCallback(async () => {
    try {
      if (!isAuthenticated || !user) {
      }
    } catch (error) {
      logout()
      queryClient.removeQueries({ queryKey: ["crypto-keys"] })
      router.push("/auth/login")
    }
  }, [isAuthenticated, user, logout, router])

  const handleLogout = () => {
    logout()
    queryClient.removeQueries({ queryKey: ["crypto-keys"] })
    router.push("/auth/login")
  }

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  return {
    user,
    isAuthenticated,
    logout: handleLogout,
    checkAuth,
  }
}
