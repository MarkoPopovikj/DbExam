"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { usePathname, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"
import Link from "next/link"

import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { Label } from "@/components/Label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/Select"
import { TabNavigation, TabNavigationLink } from "@/components/TabNavigation"
import { toast, parseApiError } from "@/lib/toast"
import { api } from "@/lib/api"
import { useCreateUser, useUpdateUser, useUsers } from "@/query/useUsers"
import type { Role } from "@/lib/api/types/Auth"
import { useState } from "react"
import { JobTable } from "@/components/jobs/JobTable"

const buildCreateSchema = () =>
  z
    .object({
      username: z.string().min(3, "Корисничкото име мора да има најмалку 3 знаци"),
      email: z.string().email("Внесете валидна е-пошта"),
      password: z
        .string()
        .min(8, "Лозинката мора да има најмалку 8 знаци")
        .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, "Лозинката мора да содржи најмалку една буква и една бројка"),
      confirm_password: z.string().min(1, "Потврдете ја лозинката"),
      first_name: z.string().min(1, "Името е задолжително"),
      last_name: z.string().min(1, "Презимето е задолжително"),
      role: z.enum(["admin", "user"], {
        errorMap: () => ({ message: "Улогата е задолжителна" }),
      }),
      is_active: z.boolean(),
    })
    .refine((d) => d.password === d.confirm_password, {
      message: "Лозинките не се совпаѓаат",
      path: ["confirm_password"],
    })

const buildEditSchema = () =>
  z.object({
    username: z.string().min(3, "Корисничкото име мора да има најмалку 3 знаци"),
    email: z.string().email("Внесете валидна е-пошта"),
    first_name: z.string().min(1, "Името е задолжително"),
    last_name: z.string().min(1, "Презимето е задолжително"),
    role: z.enum(["admin", "user"], {
      errorMap: () => ({ message: "Улогата е задолжителна" }),
    }),
    is_active: z.boolean(),
  })

type CreateData = z.infer<ReturnType<typeof buildCreateSchema>>
type EditData = z.infer<ReturnType<typeof buildEditSchema>>

// ─── Shared field error ──────────────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-sm text-red-600 dark:text-red-400">{message}</p>
}

// ─── Section heading ─────────────────────────────────────────────────────────

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="border-b pb-2 text-sm font-semibold text-gray-900 dark:border-gray-800 dark:text-gray-100">
      {children}
    </h3>
  )
}

// ─── Create form ─────────────────────────────────────────────────────────────

export function CreateUserForm() {
  const router = useRouter()
  const createMutation = useCreateUser()
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)

  const schema = buildCreateSchema()
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    control,
    formState: { errors },
  } = useForm<CreateData>({
    resolver: zodResolver(schema),
    mode: "onSubmit",
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirm_password: "",
      first_name: "",
      last_name: "",
      role: "user",
      is_active: true,
    },
  })

  const isBusy = createMutation.isPending || isCheckingAvailability

  const onSubmit = async (data: CreateData) => {
    clearErrors(["username", "email"])
    setIsCheckingAvailability(true)
    const fallback = "Не можевме да ја провериме достапноста. Обидете се повторно."

    try {
      try {
        await api.users.checkAvailable({ username: data.username })
      } catch (error: unknown) {
        const parsed = await parseApiError(error, fallback)
        if (parsed.status === 409) {
          setError("username", { message: "Ова корисничко име веќе е зафатено" })
        } else {
          toast.error(parsed.message)
        }
        return
      }

      try {
        await api.users.checkAvailable({ email: data.email })
      } catch (error: unknown) {
        const parsed = await parseApiError(error, fallback)
        if (parsed.status === 409) {
          setError("email", { message: "Оваа е-пошта веќе се користи" })
        } else {
          toast.error(parsed.message)
        }
        return
      }
    } finally {
      setIsCheckingAvailability(false)
    }

    try {
      await createMutation.mutateAsync({
        username: data.username,
        email: data.email,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
        role: data.role,
        is_active: data.is_active,
      })
      toast.success("Корисникот е успешно креиран")
      router.push("/admin/users")
    } catch (error: unknown) {
      const parsed = await parseApiError(error, "Неуспешно креирање на корисник")
      toast.error(parsed.message)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <SectionHeading>{"Податоци за сметката"}</SectionHeading>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="username">{"Корисничко име"} *</Label>
            <Input id="username" {...register("username")} placeholder={"korisnik"} hasError={!!errors.username} disabled={isBusy} />
            <FieldError message={errors.username?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">{"Е-пошта"} *</Label>
            <Input id="email" type="email" {...register("email")} placeholder={"korisnik@example.com"} hasError={!!errors.email} disabled={isBusy} />
            <FieldError message={errors.email?.message} />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <SectionHeading>{"Лични податоци"}</SectionHeading>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="first_name">{"Име"} *</Label>
            <Input id="first_name" {...register("first_name")} placeholder={"Име"} hasError={!!errors.first_name} disabled={isBusy} />
            <FieldError message={errors.first_name?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="last_name">{"Презиме"} *</Label>
            <Input id="last_name" {...register("last_name")} placeholder={"Презиме"} hasError={!!errors.last_name} disabled={isBusy} />
            <FieldError message={errors.last_name?.message} />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <SectionHeading>{"Безбедност и дозволи"}</SectionHeading>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="password">{"Лозинка"} *</Label>
            <Input id="password" type="password" {...register("password")} placeholder="••••••••" hasError={!!errors.password} disabled={isBusy} />
            <FieldError message={errors.password?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm_password">{"Потврди лозинка"} *</Label>
            <Input id="confirm_password" type="password" {...register("confirm_password")} placeholder="••••••••" hasError={!!errors.confirm_password} disabled={isBusy} />
            <FieldError message={errors.confirm_password?.message} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>{"Улога"} *</Label>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={isBusy}>
                  <SelectTrigger hasError={!!errors.role}>
                    <SelectValue placeholder={"Улога"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">{"Корисник"}</SelectItem>
                    <SelectItem value="admin">{"Администратор"}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError message={errors.role?.message} />
          </div>

          <div className="space-y-2">
            <Label>{"Статус"}</Label>
            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value ? "true" : "false"}
                  onValueChange={(v) => field.onChange(v === "true")}
                  disabled={isBusy}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">{"Активен"}</SelectItem>
                    <SelectItem value="false">{"Неактивен"}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>
      </div>

      <div className="mt-7 pt-6">
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" disabled={isBusy} onClick={() => router.push("/admin/users")}>
            {"Откажи"}
          </Button>
          <Button type="submit" disabled={isBusy}>
            {isBusy ? "Се креира..." : "Креирај корисник"}
          </Button>
        </div>
      </div>
    </form>
  )
}

// ─── Edit form ────────────────────────────────────────────────────────────────

export function EditUserForm({ userId }: { userId: number }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isEntitiesTab = searchParams.get("tab") === "jobs"

  const tabHref = (next: "account" | "jobs") => {
    const params = new URLSearchParams(searchParams.toString())
    if (next === "account") params.delete("tab")
    else params.set("tab", "jobs")
    const q = params.toString()
    return q ? `${pathname}?${q}` : pathname
  }

  const { data, isLoading, isError } = useUsers()
  const user = data?.users?.find((u) => u.id === userId)
  const updateMutation = useUpdateUser()
  const isPending = updateMutation.isPending

  const schema = buildEditSchema()
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<EditData>({
    resolver: zodResolver(schema),
    mode: "onSubmit",
  })

  useEffect(() => {
    if (!user) return
    reset({
      username: user.username || "",
      email: user.email || "",
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      role: (user.role as Role) || "worker",
      is_active: !!user.is_active,
    })
  }, [user, reset])

  const onSubmit = async (formData: EditData) => {
    try {
      await updateMutation.mutateAsync({
        id: userId,
        data: {
          username: formData.username,
          email: formData.email,
          first_name: formData.first_name,
          last_name: formData.last_name,
          role: formData.role,
          is_active: formData.is_active,
        },
      })
      toast.success("Корисникот е успешно ажуриран")
      router.push("/admin/users")
    } catch (error: unknown) {
      const parsed = await parseApiError(error, "Неуспешно ажурирање на корисник")
      toast.error(parsed.message)
    }
  }

  if (isLoading) {
    return <p className="text-sm text-gray-600 dark:text-gray-400">{"Се вчитува..."}</p>
  }

  if (isError) {
    return (
      <p className="text-sm text-red-600 dark:text-red-400">
        {"Неуспешно ажурирање на корисник"}{" "}
        <Link href="/admin/users" className="underline">{"Назад"}</Link>
      </p>
    )
  }

  if (!user) {
    return (
      <p className="text-sm text-gray-600 dark:text-gray-400">
        {"Страницата не е пронајдена."}{" "}
        <Link href="/admin/users" className="text-primary-600 underline dark:text-primary-400">{"Назад"}</Link>
      </p>
    )
  }

  return (
    <div className="w-full">
      <TabNavigation variant="solid" className="mt-2 sm:mt-3">
        <TabNavigationLink asChild active={!isEntitiesTab}>
          <Link href={tabHref("account")} scroll={false}>{"Сметка и детали"}</Link>
        </TabNavigationLink>
        <TabNavigationLink asChild active={isEntitiesTab}>
          <Link href={tabHref("jobs")} scroll={false}>{"Обврски"}</Link>
        </TabNavigationLink>
      </TabNavigation>

      {isEntitiesTab ? (
        <div className="mt-6">
          <JobTable userId={userId} />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
          <div className="space-y-4">
            <SectionHeading>{"Податоци за сметката"}</SectionHeading>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-username">{"Корисничко име"} *</Label>
                <Input id="edit-username" {...register("username")} placeholder={"korisnik"} hasError={!!errors.username} disabled={isPending} />
                <FieldError message={errors.username?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">{"Е-пошта"} *</Label>
                <Input id="edit-email" type="email" {...register("email")} placeholder={"korisnik@example.com"} hasError={!!errors.email} disabled={isPending} />
                <FieldError message={errors.email?.message} />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <SectionHeading>{"Лични податоци"}</SectionHeading>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-first-name">{"Име"} *</Label>
                <Input id="edit-first-name" {...register("first_name")} placeholder={"Име"} hasError={!!errors.first_name} disabled={isPending} />
                <FieldError message={errors.first_name?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-last-name">{"Презиме"} *</Label>
                <Input id="edit-last-name" {...register("last_name")} placeholder={"Презиме"} hasError={!!errors.last_name} disabled={isPending} />
                <FieldError message={errors.last_name?.message} />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <SectionHeading>{"Безбедност и дозволи"}</SectionHeading>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{"Улога"} *</Label>
                <Controller
                  name="role"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange} disabled={isPending}>
                      <SelectTrigger hasError={!!errors.role}>
                        <SelectValue placeholder={"Улога"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="worker">{"Оператор"}</SelectItem>
                        <SelectItem value="admin">{"Администратор"}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.role?.message} />
              </div>

              <div className="space-y-2">
                <Label>{"Статус"}</Label>
                <Controller
                  name="is_active"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ? "true" : "false"}
                      onValueChange={(v) => field.onChange(v === "true")}
                      disabled={isPending}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">{"Активна"}</SelectItem>
                        <SelectItem value="false">{"Неактивна"}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>
          </div>

          <div className="mt-7 pt-6">
            <div className="flex justify-end gap-3">
              <Button type="button" variant="secondary" disabled={isPending} onClick={() => router.push("/admin/users")}>
                {"Откажи"}
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Се зачувува..." : "Зачувај промени"}
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
