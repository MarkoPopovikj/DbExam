"use client"

import { Button } from "../Button"
import { Input } from "../Input"
import { Label } from "../Label"
import { api } from "@/lib/api"
import { toast, parseApiError } from "@/lib/toast"
import { updateUser, type UpdateUser } from "@/lib/api/validation/user"
import { useUser } from "@/query/useUser"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  RiArrowLeftSLine,
  RiUploadCloud2Line,
  RiCheckLine,
  RiErrorWarningLine,
} from "@remixicon/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { useRouter } from "next/navigation"
import { UserAvatar } from "@/components/navigation/UserAvatar"

export default function EditProfileForm() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { data: user, isLoading: userLoading } = useUser()

  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [emailStatus, setEmailStatus] = useState<
    "idle" | "checking" | "available" | "taken"
  >("idle")

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<UpdateUser>({
    resolver: zodResolver(updateUser),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
    },
    mode: "onChange",
  })

  const currentEmail = watch("email")

  useEffect(() => {
    if (user && currentEmail === user.email) {
      setEmailStatus("idle")
    } else if (emailStatus === "available" || emailStatus === "taken") {
      setEmailStatus("idle")
    }
  }, [currentEmail, user])

  useEffect(() => {
    if (user) {
      reset({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
      })
    }
  }, [user, reset])

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    }
  }, [avatarPreview])

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Големината на сликата не смее да надмине 5MB.")
        return
      }
      setSelectedAvatar(file)
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  // --- Mutations ---

  const checkAvailabilityMutation = useMutation({
    mutationFn: async (emailToCheck: string) => {
      try {
        await api.users.checkAvailable({ email: emailToCheck })
        return
      } catch (error: unknown) {
        const parsed = await parseApiError(
          error,
          "Неуспешна проверка на е-поштата.",
        )

        // Backward compatibility for API versions that still expect a JSON body on GET /available.
        if (
          parsed.status === 400 &&
          /invalid json payload/i.test(parsed.message) &&
          user?.id
        ) {
          const result = await api.users.getUsers({
            email: emailToCheck,
            limit: 20,
          })

          const takenByAnotherUser = (result.users || []).some(
            (candidate) =>
              candidate.email?.toLowerCase() === emailToCheck.toLowerCase() &&
              candidate.id !== user.id,
          )

          if (takenByAnotherUser) {
            throw { status: 409, message: "Username or Email is already taken" }
          }

          return
        }

        throw error
      }
    },
    onSuccess: () => {
      setEmailStatus("available")
    },
    onError: async (error: unknown) => {
      const parsed = await parseApiError(
        error,
        "Неуспешна проверка на е-поштата.",
      )

      if (parsed.status === 409) {
        setEmailStatus("taken")
        toast.error("Оваа е-пошта веќе се користи.", { richColors: true })
        return
      }

      setEmailStatus("idle")
      toast.error(parsed.message, { richColors: true })
    },
  })

  const updateProfileMutation = useMutation({
    mutationFn: async (data: UpdateUser) => {
      if (!user?.id) {
        throw new Error("Недостасува ID на корисник.")
      }

      const payload = {
        first_name: data.first_name ?? undefined,
        last_name: data.last_name ?? undefined,
        email: data.email ?? undefined,
      }

      return api.users.updateUser(user.id, payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] })
    },
  })

  const uploadAvatarMutation = useMutation({
    mutationFn: async (file: File | null) => {
      if (!user?.id) {
        throw new Error("Недостасува ID на корисник.")
      }

      return api.users.uploadAvatar(user.id, file)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] })
    },
  })

  const handleCheckEmail = () => {
    if (!currentEmail || errors.email || currentEmail === user?.email) return
    setEmailStatus("checking")
    checkAvailabilityMutation.mutate(currentEmail)
  }

  const handleAvatarUpload = async () => {
    if (!selectedAvatar) return
    try {
      await uploadAvatarMutation.mutateAsync(selectedAvatar)
      toast.success("Аватарот е успешно ажуриран!", { richColors: true })
      setSelectedAvatar(null)
    } catch (error: unknown) {
      const parsed = await parseApiError(
        error,
        "Неуспешно прикачување на аватар.",
      )
      toast.error(parsed.message, { richColors: true })
    }
  }

  const handleRemoveAvatar = async () => {
    try {
      await uploadAvatarMutation.mutateAsync(null)
      toast.success("Аватарот е успешно отстранет!", { richColors: true })
      setSelectedAvatar(null)
      setAvatarPreview(null)
    } catch (error: unknown) {
      const parsed = await parseApiError(
        error,
        "Неуспешно отстранување на аватар.",
      )
      toast.error(parsed.message, { richColors: true })
    }
  }

  const onSubmit = async (data: UpdateUser) => {
    if (isEmailChanged && emailStatus !== "available") {
      toast.error("Проверете ја достапноста на е-поштата пред зачувување.", {
        richColors: true,
      })
      return
    }

    if (emailStatus === "taken") {
      toast.error("Изберете достапна е-пошта.", {
        richColors: true,
      })
      return
    }

    try {
      await updateProfileMutation.mutateAsync(data)
      toast.success("Профилот е успешно ажуриран!", { richColors: true })
      setEmailStatus("idle") // Reset status after successful save
    } catch (error: unknown) {
      const parsed = await parseApiError(
        error,
        "Неуспешно ажурирање на профилот.",
      )
      toast.error(parsed.message, { richColors: true })
    }
  }

  const onInvalid = (errors: any) => {
    if (errors.root) {
      toast.error(errors.root.message, { richColors: true })
      return
    }
    const errorMessages = Object.entries(errors)
      .map(
        ([field, error]: [string, any]) =>
          `${field}: ${error?.message || "Грешка"}`,
      )
      .join(", ")

    toast.error(`${"Невалидни полиња:"} ${errorMessages}`, {
      richColors: true,
    })
  }

  const hasError = (fieldPath: keyof UpdateUser) => !!errors[fieldPath]

  if (userLoading) {
    return <div className="p-6 text-sm text-gray-500">Се вчитува...</div>
  }

  const hasCustomAvatar =
    user?.avatar_url && !user.avatar_url.includes("placehold.co")
  const isEmailChanged = !!currentEmail && currentEmail !== user?.email
  const isSaveDisabled =
    updateProfileMutation.isPending ||
    (isEmailChanged && emailStatus !== "available") ||
    emailStatus === "checking" ||
    emailStatus === "taken"

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
      <div className="space-y-8">
        {/* Header & Avatar Section */}
        <div className="space-y-6">
          <div className="mb-4 flex items-center gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 bg-white transition-colors hover:border-gray-400 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600 dark:hover:bg-gray-800"
              aria-label="Назад"
            >
              <RiArrowLeftSLine className="h-4 w-4 text-gray-600 dark:text-gray-400" />
            </button>
            <div className="flex-1">
              <h1 className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-gray-50">
                Уреди профил
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Ажурирајте ги аватарот и информациите за сметката
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <UserAvatar
              src={avatarPreview || user?.avatar_url}
              name={`${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim() || user?.username}
              fallback="?"
              className="size-20 rounded-2xl bg-gray-50 dark:bg-gray-900"
              initialsClassName="text-xl font-semibold text-gray-400"
            />

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Label
                  htmlFor="avatar-upload"
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-900 dark:text-gray-200 dark:ring-gray-700 dark:hover:bg-gray-800 ${
                    uploadAvatarMutation.isPending
                      ? "pointer-events-none opacity-50"
                      : ""
                  }`}
                >
                  <RiUploadCloud2Line className="size-4" />
                  Избери нова слика
                </Label>

                {selectedAvatar && (
                  <Button
                    type="button"
                    onClick={handleAvatarUpload}
                    disabled={uploadAvatarMutation.isPending}
                    className="h-9 px-4 py-2 text-sm"
                  >
                    {uploadAvatarMutation.isPending
                      ? "Се прикачува..."
                      : "Зачувај аватар"}
                  </Button>
                )}

                {hasCustomAvatar && !selectedAvatar && (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleRemoveAvatar}
                    disabled={uploadAvatarMutation.isPending}
                    className="h-9 bg-red-50 px-4 py-2 text-sm text-red-600 hover:bg-red-100 hover:text-red-700 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                  >
                    Отстрани
                  </Button>
                )}
              </div>

              <Input
                id="avatar-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
                disabled={uploadAvatarMutation.isPending}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Препорачано: квадратна слика, максимум 5MB.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-3 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Основни информации
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Вашето име и контакт е-пошта
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="first_name">Име</Label>
              <Input
                id="first_name"
                {...register("first_name")}
                placeholder="пр. Иван"
                disabled={updateProfileMutation.isPending}
                hasError={hasError("first_name")}
              />
              {errors.first_name?.message && (
                <p className="text-sm text-red-500">
                  {errors.first_name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="last_name">Презиме</Label>
              <Input
                id="last_name"
                {...register("last_name")}
                placeholder="пр. Иванов"
                disabled={updateProfileMutation.isPending}
                hasError={hasError("last_name")}
              />
              {errors.last_name?.message && (
                <p className="text-sm text-red-500">
                  {errors.last_name.message}
                </p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="email">Е-пошта</Label>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Input
                    id="email"
                    type="email"
                    {...register("email")}
                    placeholder="john.doe@example.com"
                    disabled={
                      updateProfileMutation.isPending ||
                      checkAvailabilityMutation.isPending
                    }
                    hasError={hasError("email") || emailStatus === "taken"}
                    className={
                      emailStatus === "available"
                        ? "border-green-500 focus:ring-green-500"
                        : ""
                    }
                  />
                  {/* Status Icons inside the input */}
                  {emailStatus === "available" && (
                    <RiCheckLine className="absolute right-3 top-1/2 size-5 -translate-y-1/2 text-green-500" />
                  )}
                  {emailStatus === "taken" && (
                    <RiErrorWarningLine className="absolute right-3 top-1/2 size-5 -translate-y-1/2 text-red-500" />
                  )}
                </div>

                {/* Verify Button only shows when they type a new email */}
                {isEmailChanged && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleCheckEmail}
                    disabled={
                      !!errors.email ||
                      checkAvailabilityMutation.isPending ||
                      emailStatus === "available"
                    }
                    className="whitespace-nowrap"
                  >
                    {checkAvailabilityMutation.isPending
                      ? "Се проверува..."
                      : "Провери достапност"}
                  </Button>
                )}
              </div>

              {errors.email?.message ? (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              ) : emailStatus === "available" ? (
                <p className="text-sm text-green-600 dark:text-green-400">
                  {"Оваа е-пошта е достапна!"}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-7 pt-6 dark:border-gray-700">
        <div className="flex justify-end">
          <Button type="submit" disabled={isSaveDisabled}>
            {updateProfileMutation.isPending
              ? "Се зачувува..."
              : "Зачувај детали за профил"}
          </Button>
        </div>
      </div>
    </form>
  )
}
