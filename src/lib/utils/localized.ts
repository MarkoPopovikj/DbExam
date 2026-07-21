export type LocalizedMap = Record<string, string>

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const normalizeRecord = (value: Record<string, unknown>): LocalizedMap => {
  const normalized: LocalizedMap = {}
  Object.entries(value).forEach(([key, entry]) => {
    if (typeof entry === 'string') {
      normalized[key] = entry
      return
    }

    if (entry == null) {
      return
    }

    normalized[key] = String(entry)
  })
  return normalized
}

export const parseLocalizedMap = (value: unknown): LocalizedMap => {
  if (isRecord(value)) {
    return normalizeRecord(value)
  }

  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) {
      return {}
    }

    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
      try {
        const parsed = JSON.parse(trimmed)
        if (isRecord(parsed)) {
          return normalizeRecord(parsed)
        }
      } catch {
        // Keep raw string fallback below.
      }
    }

    return { mk: trimmed, en: trimmed }
  }

  return {}
}

export const getLocalizedText = (
  value: unknown,
  language: string,
  fallback: string = '—'
): string => {
  const localized = parseLocalizedMap(value)

  return (
    localized[language] ||
    localized.mk ||
    localized.en ||
    Object.values(localized).find((entry) => typeof entry === 'string' && entry.trim().length > 0) ||
    fallback
  )
}
