"use client"

import Link from "next/link"
import { Symbol } from "@/../public/Symbol"
import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"

const loginSchema = z.object({
  email: z.string().email("Внесете валидна Емаил адреса"),
  password: z.string().min(6, "Лозинката мора да е барем 6 карактери долга"),
})

type LoginFormData = z.infer<typeof loginSchema>

type LoginFormProps = {
  title?: string
  subtitle?: string
}

export function LoginForm({ title, subtitle }: LoginFormProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
  })

  const onSubmit = async (data: LoginFormData) => {
    try {
      setError(null)

      await api.auth.login({
        email: data.email,
        password: data.password,
      })

      router.push("/admin/overview")
    } catch (err: any) {
      const status = err?.response?.status ?? err?.status

      let msg = "Грешка при најава. Проверете ги вашите Емаил и Лозинка."
      if (status === 401) msg = "Невалидна Емаил адреса или Лозинка"
      if (status === 429) msg = "Премногу обиди. Обидете се повторно подоцна."
      if (err?.message && typeof err.message === "string") {
        msg = err.message
      }

      setError(msg)
    }
  }

  return (
    <div className="relative">
      <div className="text-center">
        <div className="mx-auto w-fit rounded-lg bg-gradient-to-b from-white to-gray-100 p-2 shadow-lg shadow-gray-300/40 ring-1 ring-inset ring-gray-200/25 sm:p-3 dark:from-white dark:to-white dark:shadow-gray-900/40 dark:ring-gray-600/25">
          <Symbol className="size-6 text-gray-700 sm:size-8 dark:text-gray-700" />
        </div>

        <h1 className="mb-4 mt-5 text-xl font-semibold tracking-tight text-gray-800 sm:text-2xl dark:text-gray-100">
          {title ?? "Добредојдовте   назад"}
        </h1>

        {subtitle != null && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="login-email" className="sr-only">
              Емаил
            </Label>
            <Input
              id="login-email"
              type="email"
              placeholder="email@example.com"
              autoComplete="email"
              hasError={!!errors.email}
              className="h-11 w-full"
              {...register("email")}
            />

            {errors.email && (
              <p className="mt-1 text-xs text-red-500">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="login-password" className="sr-only">
              Лозинка
            </Label>
            <Input
              id="login-password"
              type="password"
              placeholder="Лозинка"
              autoComplete="current-password"
              hasError={!!errors.password}
              className="h-11 w-full"
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">
                {errors.password.message}
              </p>
            )}
          </div>
        </div>

        {error && (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        <Button
          type="submit"
          variant="primary"
          className="mt-6 w-full dark:text-white"
          isLoading={isSubmitting}
          loadingText="Најавување..."
          disabled={isSubmitting}
        >
          Најава
        </Button>
      </form>

      <div className="mt-2 flex flex-col items-center gap-3 pt-4">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Немате кориснички профил?{" "}
          <Link
            href="/auth/register"
            className="font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400"
          >
            Регистрација
          </Link>
        </div>
      </div>
    </div>
  )
}
