import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useEffect, useState, type FormEvent } from "react"

import {
  AuthBrandMark,
  AuthErrorBanner,
  AuthLayout,
  authInputClassName,
} from "@/components/auth/AuthLayout"
import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import { getRequestErrorMessage } from "@/lib/api"
import { useAuth } from "@/providers/auth-provider"

// Same-origin paths only. A full URL or "//host" would make this an open
// redirect, and /login would send the user straight back here.
function isReturnable(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/login")
  )
}

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Најава | DbExam" }] }),
  validateSearch: (search: Record<string, unknown>): { returnTo?: string } =>
    isReturnable(search.returnTo) ? { returnTo: search.returnTo } : {},
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const { status, login } = useAuth()
  const { returnTo } = Route.useSearch()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Already signed in: go on to where they were headed.
  useEffect(() => {
    if (status === "authenticated") navigate({ href: returnTo ?? "/", replace: true })
  }, [status, returnTo, navigate])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    if (!email.trim()) return setError("Внесете е-пошта.")
    if (!password) return setError("Внесете лозинка.")

    setBusy(true)
    try {
      await login({ email: email.trim(), password })
      // The effect above navigates once the status turns authenticated.
    } catch (loginError) {
      setBusy(false)
      setError(
        getRequestErrorMessage(loginError, "Најавата не успеа. Обидете се повторно."),
      )
    }
  }

  return (
    <AuthLayout>
      <AuthBrandMark />

      <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-gray-900 dark:text-gray-50">
        Добредојдовте
      </h1>
      <p className="mt-2 text-sm text-gray-500">Пристап само за овластени корисници.</p>

      {/* POST keeps the credentials out of the URL if the browser submits before hydration. */}
      <form method="post" onSubmit={submit} className="mt-8" noValidate>
        {error && <AuthErrorBanner message={error} />}

        <div className="space-y-5">
          <div>
            <Label htmlFor="login-email" className="font-medium">
              Е-пошта
            </Label>
            <Input
              id="login-email"
              type="email"
              placeholder="ime@primer.mk"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2"
              inputClassName={authInputClassName}
            />
          </div>

          <div>
            <Label htmlFor="login-password" className="font-medium">
              Лозинка
            </Label>
            <Input
              id="login-password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2"
              inputClassName={authInputClassName}
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          className="mt-8 h-12 w-full rounded-[10px] text-[15px] font-semibold"
          isLoading={busy}
          loadingText="Најавување..."
        >
          Најави се
        </Button>
      </form>
    </AuthLayout>
  )
}
