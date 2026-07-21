import { toast as sonnerToast } from "sonner"
import type { ReactNode } from "react"

const CORS_ERROR_PATTERN = /(cors|cross-origin|cross origin|failed to fetch|networkerror)/i

type UiLocale = "en" | "mk"
type LocalizedTextKey =
  | "cacheClearHint"
  | "genericServer"
  | "genericSomethingWrong"
  | "requestFailed"
  | "sessionExpired"
  | "forbiddenAction"
  | "zoneCreateSuccess"
  | "zoneCreateError"
  | "zoneUpdateSuccess"
  | "zoneUpdateError"
  | "zoneDeleteSuccess"
  | "zoneDeleteError"

const localizedText: Record<UiLocale, Record<LocalizedTextKey, string>> = {
  en: {
    cacheClearHint: "Clean your browser cache",
    genericServer: "Server error. Please try again in a moment.",
    genericSomethingWrong: "Something went wrong. Please try again.",
    requestFailed: "Request failed",
    sessionExpired: "Session has expired. Please log in again.",
    forbiddenAction: "You do not have permission to access this function.",
    zoneCreateSuccess: "Zone created successfully.",
    zoneCreateError: "Failed to create zone.",
    zoneUpdateSuccess: "Zone updated successfully.",
    zoneUpdateError: "Failed to update zone.",
    zoneDeleteSuccess: "Zone deleted successfully.",
    zoneDeleteError: "Failed to delete zone.",
  },
  mk: {
    cacheClearHint: "Исчистете го кешот на прелистувачот",
    genericServer: "Грешка на серверот. Обидете се повторно за момент.",
    genericSomethingWrong: "Настана грешка. Обидете се повторно.",
    requestFailed: "Барањето не успеа",
    sessionExpired: "Сесијата истече. Најавете се повторно.",
    forbiddenAction: "Немате дозвола за пристап до оваа функција.",
    zoneCreateSuccess: "Зоната е успешно креирана.",
    zoneCreateError: "Настана грешка при креирање на зоната.",
    zoneUpdateSuccess: "Зоната е успешно ажурирана.",
    zoneUpdateError: "Настана грешка при ажурирање на зоната.",
    zoneDeleteSuccess: "Зоната е успешно избришана.",
    zoneDeleteError: "Настана грешка при бришење на зоната.",
  },
}

const resolveUiLocale = (): UiLocale => {
  if (typeof document === "undefined") {
    return "en"
  }

  const lang = document.documentElement.lang?.toLowerCase().trim()
  if (lang?.startsWith("mk")) {
    return "mk"
  }

  return "en"
}

export const getLocalizedText = (key: LocalizedTextKey): string => {
  const locale = resolveUiLocale()
  return localizedText[locale][key] || localizedText.en[key]
}

type ToastOptions = Parameters<typeof sonnerToast.error>[1]

type ErrorLikeWithResponse = {
  response: Response
  status?: number
  message?: unknown
}

export type ParsedError = {
  message: string
  status?: number
}

const appendCacheClearHint = (message?: ReactNode): ReactNode => {
  if (typeof message === "string") {
    if (!CORS_ERROR_PATTERN.test(message)) return message
    return getLocalizedText("cacheClearHint")
  }
  return message
}

const truncate = (value: string, max = 240): string => {
  const normalized = value.replace(/\s+/g, " ").trim()
  if (normalized.length <= max) return normalized
  return `${normalized.slice(0, max - 1)}…`
}

const cleanValidationMessage = (message: string): string => {
  const withoutPrefix = message.replace(/^validation error:\s*/i, "")
  const withoutPathSuffix = withoutPrefix.replace(/\s+at\s+"[^"]+"\s*$/i, "")
  const compact = withoutPathSuffix.replace(/\s+/g, " ").trim()

  if (!compact) return message

  const normalized = compact.charAt(0).toUpperCase() + compact.slice(1)
  return normalized
}

const extractFromPayload = (payload: unknown): string | undefined => {
  if (!payload) return undefined

  if (typeof payload === "string") {
    const text = payload.trim()
    return text ? text : undefined
  }

  if (Array.isArray(payload)) {
    for (const item of payload) {
      const candidate = extractFromPayload(item)
      if (candidate) return candidate
    }
    return undefined
  }

  if (typeof payload === "object") {
    const record = payload as Record<string, unknown>
    const keys = ["message", "error", "detail", "description", "title"]
    for (const key of keys) {
      const candidate = extractFromPayload(record[key])
      if (candidate) return candidate
    }

    const nestedKeys = ["errors", "details", "data"]
    for (const key of nestedKeys) {
      const candidate = extractFromPayload(record[key])
      if (candidate) return candidate
    }
  }

  return undefined
}

const parseResponseMessage = async (response: Response): Promise<string | undefined> => {
  try {
    const cloned = response.clone()
    const contentType = cloned.headers.get("content-type") || ""

    if (contentType.includes("application/json")) {
      const jsonPayload = await cloned.json()
      return extractFromPayload(jsonPayload)
    }

    const textPayload = await cloned.text()
    return extractFromPayload(textPayload)
  } catch {
    return undefined
  }
}

const getStatusFromError = (error: unknown): number | undefined => {
  if (!error || typeof error !== "object") return undefined
  const record = error as Record<string, unknown>

  if (typeof record.status === "number") return record.status

  const response = record.response
  if (response instanceof Response) return response.status

  if (response && typeof response === "object") {
    const nestedStatus = (response as Record<string, unknown>).status
    if (typeof nestedStatus === "number") return nestedStatus
  }

  return undefined
}

const isErrorWithResponse = (error: unknown): error is ErrorLikeWithResponse => {
  return !!error && typeof error === "object" && (error as Record<string, unknown>).response instanceof Response
}

export const parseApiError = async (
  error: unknown,
  fallbackMessage = getLocalizedText("genericSomethingWrong"),
): Promise<ParsedError> => {
  const status = getStatusFromError(error)
  let message: string | undefined

  if (isErrorWithResponse(error)) {
    message = await parseResponseMessage(error.response)
  }

  if (!message && error && typeof error === "object") {
    const record = error as Record<string, unknown>
    message =
      extractFromPayload(record.message) ||
      extractFromPayload(record.error) ||
      extractFromPayload(record.data) ||
      extractFromPayload(record.response)
  }

  const normalized = message && !/^Internal Server Error$/i.test(message)
    ? truncate(cleanValidationMessage(message))
    : undefined

  if (normalized) {
    return { message: normalized, status }
  }

  if (status && status >= 500) {
    return { message: getLocalizedText("genericServer"), status }
  }

  return { message: fallbackMessage, status }
}

const originalError = sonnerToast.error.bind(sonnerToast)

export const toast = Object.assign(sonnerToast, {
  error: ((message?: ReactNode, data?: Parameters<typeof sonnerToast.error>[1]) => {
    return originalError(appendCacheClearHint(message), data)
  }) as typeof sonnerToast.error,
  apiError: (async (
    error: unknown,
    fallbackMessage = getLocalizedText("genericSomethingWrong"),
    data?: ToastOptions,
  ) => {
    const parsed = await parseApiError(error, fallbackMessage)
    const requestFailedText = getLocalizedText("requestFailed")
    const title = parsed.status ? `${requestFailedText} (${parsed.status})` : requestFailedText

    return originalError(title, {
      ...data,
      description: appendCacheClearHint(parsed.message),
      duration: data?.duration ?? 5500,
    })
  }) as (
    error: unknown,
    fallbackMessage?: string,
    data?: ToastOptions,
  ) => Promise<ReturnType<typeof originalError>>,
})
